#!/usr/bin/env python3
"""Xem Chỉ Tay: nhận hai ảnh lòng bàn tay, hỏi Claude Opus 5.6 (high) qua Hermes, trả JSON.

GET  /api/ping            {"ok":true}
POST /api/read            {"gioi","thuan","trai":dataURL,"phai":dataURL} -> {"id"}   (ảnh đã kẻ lưới 10x10)
GET  /api/job/<id>        {"state":"run|done|fail","steps":{"trai","phai","so"},"result"|"error","tay"}
Mở cho mọi người. Giới hạn ở .secrets/ai.json: {"daily_limit":30,"per_ip":5} lượt mỗi ngày. Ảnh và phiên Hermes bị xoá ngay khi đọc xong.
"""
import base64, hashlib, ipaddress, json, os, re, secrets, subprocess, sys, tempfile, threading, time
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, '.secrets', 'ai.json')))
USAGE_F = os.path.join(ROOT, '.secrets', 'usage.json')
ORIGINS = {'https://chitay.tanninh.id.vn', 'http://127.0.0.1:8137'}
HERMES = os.path.expanduser('~/.local/bin/hermes')
MODEL = 'claude-opus-5-6'
IDS = ['sinh_dao', 'tri_dao', 'tam_dao', 'dinh_menh', 'hon_nhan', 'thai_duong']
JOBS, MU = {}, threading.Lock()
RUN = threading.Semaphore(2)
MUOI = CFG['muoi']
KHIA = ['tinh_cach', 'cong_viec', 'tien_bac', 'tinh_duyen', 'gia_dao', 'quy_nhan', 'suc_khoe', 'van_trinh']
CAM = ('Viết tiếng Việt có dấu, lời thường, xưng hô "bạn". Nói thẳng và cân bằng như thầy xem tay có tâm: điều hay nói là hay, '
       'điều dở nói rõ là dở, không nịnh, không biến điểm yếu thành lời khen, không doạ. Mỗi nhận xét phải dựa vào nét thật sự nhìn thấy '
       '(ngắn, đứt, mờ, xích, chẻ nhánh, cong, dốc...); nét xấu theo dân gian thì nói dân gian xem là chưa tốt ở điểm nào. '
       'Không phán tuổi thọ, bệnh cụ thể, tai hoạ, chết chóc, không nói chắc chuyện ly hôn hay mất tiền. Không dùng dấu gạch ngang dài.')
P_TAY = '''Bạn là người xem chỉ tay theo lối dân gian Việt Nam. Ảnh được gửi là lòng bàn tay {ten} của người {gioi}, ngón tay hướng lên. Trên ảnh có kẻ lưới mờ màu lơ chia ảnh thành 10 cột, 10 hàng bằng nhau (mỗi ô = 0.1, có ghi số ở mép) để bạn đọc toạ độ; lưới không phải chỉ tay.
Nhìn kỹ các đường có THẬT trong ảnh: sinh_dao, tri_dao, tam_dao, dinh_menh, hon_nhan, thai_duong. Đường nào không thấy rõ thì found=false và points rỗng, không bịa. Điểm phải nằm đúng trên nếp da.
Trả về đúng một JSON, không chữ nào ngoài JSON:
{{"palm":true,"quality":"good|ok|bad","problem":"nếu bad: vì sao, 1 câu ngắn","shape":"kim|moc|thuy|hoa|tho","lines":[{{"id":"...","found":true,"conf":0.0,"points":[[x,y] 5-8 điểm theo thứ tự dọc đường, tỉ lệ 0-1 theo cả ảnh],"seen":"điều nhìn thấy, 1 câu","meaning":"dân gian nói gì về nét này, 1-2 câu","good":"mặt tốt, 1 câu","watch":"mặt chưa tốt hoặc dễ vướng, 1 câu"}}]}}
Liệt kê đủ 6 đường. palm=false nếu ảnh không phải lòng bàn tay. quality=bad chỉ khi không đọc nổi ba đường chính. ''' + CAM
P_SO = '''Bạn là người xem chỉ tay theo lối dân gian Việt Nam. Dưới đây là điều đã đọc được trên hai bàn tay của một người {gioi}, tay thuận: {thuan}. Theo "nam tả nữ hữu", tay chính là tay {chinh} (phần trời cho), tay kia là phần tự gây dựng.
TAY TRÁI: {trai}
TAY PHẢI: {phai}
Viết lời giải chung, chỉ dựa vào dữ liệu trên. Trả về đúng một JSON, không chữ nào ngoài JSON:
{{"title":"câu tóm tắt dưới 9 từ, có cả mặt mạnh lẫn mặt yếu","summary":"3 câu, có cả điểm sáng và điểm yếu","compare":"3 câu, nêu cụ thể đường nào giống, đường nào khác giữa hai tay","strong":["3 điểm mạnh, mỗi điểm 1 câu"],"weak":["3 điểm yếu, mỗi điểm 1 câu, nói thẳng"],"aspects":{{"<khía cạnh>":{{"level":"thuan|binh|luu_y","good":"1-2 câu mặt thuận","watch":"1-2 câu mặt chưa thuận"}}}},"advice":["3 việc cụ thể nên làm, mỗi việc 1 câu"]}}
aspects đủ 8 khoá: tinh_cach (tính cách), cong_viec (công việc), tien_bac (tiền bạc), tinh_duyen (tình duyên), gia_dao (gia đình, con cái), quy_nhan (bạn bè, người giúp và người dễ gây phiền), suc_khoe (chỉ nói sức bền, nghỉ ngơi, nếp sống; không nêu bệnh), van_trinh (tiền vận, trung vận, hậu vận: lúc nào thuận, lúc nào vất vả).
level chấm thật theo nét tay, không cho tất cả là thuan; khía cạnh thiếu dữ liệu thì để binh và nói rõ là ít dấu hiệu.
''' + CAM


class Loi(Exception):
    def __init__(self, msg, tay=None):
        super().__init__(msg); self.tay = tay


def ask(prompt, image=None):
    """Một lượt hỏi Claude; xoá phiên Hermes ngay sau đó."""
    for _ in range(2):
        cmd = [HERMES, 'chat', '--oneshot', '-Q', '--ignore-rules', '--source', 'tool', '-t', 'todo', '-m', MODEL,
               '--provider', 'anthropic', '--reasoning', 'high', '-q', prompt]
        if image:
            cmd += ['--image', image]
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=240)
        except subprocess.TimeoutExpired:
            continue
        s = re.search(r'session_id:\s*(\S+)', r.stdout + r.stderr)
        if s:
            x = subprocess.run([HERMES, 'sessions', 'delete', s.group(1), '--yes'], capture_output=True, text=True, timeout=60)
            if x.returncode:
                print('khong xoa duoc phien', s.group(1), x.stderr[-200:], file=sys.stderr, flush=True)
        m = re.search(r'\{.*\}', r.stdout, re.S)
        if m:
            try:
                return json.loads(m.group(0))
            except ValueError:
                pass
        print('AI tra loi la:', r.returncode, (r.stdout + r.stderr)[-300:], file=sys.stderr, flush=True)
        time.sleep(2)
    raise Loi('AI chưa trả lời được, thử lại sau ít phút nhé')


def chu(v, n=900):
    return re.sub(r'\s*—\s*', ', ', str(v or ''))[:n].strip()


def doc_tay(job, tay, raw, gioi):
    ten = 'TRÁI' if tay == 'trai' else 'PHẢI'
    with tempfile.NamedTemporaryFile(suffix='.jpg', dir=os.environ.get('TMPDIR')) as f:
        f.write(raw); f.flush()
        d = ask(P_TAY.format(ten=ten, gioi=gioi), f.name)
    if d.get('palm') is False or d.get('quality') == 'bad':
        raise Loi(chu(d.get('problem'), 200) or 'Chưa đọc được nét chỉ tay trong ảnh', tay)
    got = {x.get('id'): x for x in d.get('lines', []) if isinstance(x, dict)}
    lines = []
    for i in IDS:
        x = got.get(i, {}); pts = []
        for p in (x.get('points') or [])[:12]:
            try:
                pts.append([round(min(1, max(0, float(p[0]))), 4), round(min(1, max(0, float(p[1]))), 4)])
            except (TypeError, ValueError, IndexError):
                pass
        ok = bool(x.get('found')) and len(pts) > 1
        try:
            conf = float(x.get('conf') or 0)
        except (TypeError, ValueError):
            conf = 0
        lines.append({'id': i, 'found': ok, 'conf': conf, 'points': pts if ok else [], **{a: chu(x.get(a)) for a in ('seen', 'meaning', 'good', 'watch')}})
    if not any(l['found'] for l in lines[:3]):
        raise Loi('Chưa thấy rõ ba đường chính trong ảnh', tay)
    job['steps'][tay] = True
    return {'shape': chu(d.get('shape'), 10), 'lines': lines}


def loi_giai(s):
    def ds(v):
        return [chu(x, 400) for x in (v if isinstance(v, list) else [v]) if x][:4]
    a = s.get('aspects') if isinstance(s.get('aspects'), dict) else {}
    kc = []
    for k in KHIA:
        x = a.get(k)
        if isinstance(x, dict):
            kc.append({'id': k, 'level': x.get('level') if x.get('level') in ('thuan', 'binh', 'luu_y') else 'binh',
                       'good': chu(x.get('good')), 'watch': chu(x.get('watch'))})
    return {**{k: chu(s.get(k)) for k in ('title', 'summary', 'compare')}, **{k: ds(s.get(k)) for k in ('strong', 'weak', 'advice')}, 'aspects': kc}


def chay(job, anh, gioi, thuan):
    t = time.time()
    try:
        with RUN, ThreadPoolExecutor(2) as ex:
            g = 'nam' if gioi == 'nam' else 'nữ'
            fs = {k: ex.submit(doc_tay, job, k, v, g) for k, v in anh.items()}
            tay = {k: f.result() for k, f in fs.items()}
            gon = {k: json.dumps([{a: l[a] for a in ('id', 'found', 'conf', 'seen', 'meaning', 'good', 'watch')} for l in v['lines']], ensure_ascii=False) for k, v in tay.items()}
            s = ask(P_SO.format(gioi=g, thuan='trái' if thuan == 'trai' else 'phải', chinh='trái' if gioi == 'nam' else 'phải', **gon))
        job['steps']['so'] = True
        job['result'] = {'tay': tay, **loi_giai(s)}
        job['state'] = 'done'
    except Exception as e:
        job.update(state='fail', error=str(e) if isinstance(e, Loi) else 'Máy chủ gặp lỗi, thử lại nhé', tay=getattr(e, 'tay', None))
        if not isinstance(e, Loi):
            print('LOI', repr(e), file=sys.stderr, flush=True)
    finally:
        anh.clear()
        print('xong', job['state'], job.get('error', ''), int(time.time() - t), 's', file=sys.stderr, flush=True)


def dung_luot(mang):
    """Giữ một lượt trong ngày. Trả câu báo lỗi nếu hết lượt."""
    day = time.strftime('%Y-%m-%d')
    try:
        u = json.load(open(USAGE_F))
    except (OSError, ValueError):
        u = {}
    if u.get('day') != day:
        u = {'day': day, 'n': 0}
    m = u.setdefault('mang', {})
    lim, rieng = CFG.get('daily_limit'), CFG.get('per_ip')
    if lim and u['n'] >= lim:
        return 'Hôm nay đã hết lượt xem, mai quay lại nhé'
    if rieng and m.get(mang, 0) >= rieng:
        return 'Bạn đã xem hết lượt hôm nay, mai quay lại nhé'
    u['n'] += 1; m[mang] = m.get(mang, 0) + 1
    json.dump(u, open(USAGE_F, 'w'))


class H(BaseHTTPRequestHandler):
    def reply(self, code, obj=None):
        b = json.dumps(obj, ensure_ascii=False).encode() if obj is not None else b''
        self.send_response(code)
        o = self.headers.get('Origin', '')
        if o in ORIGINS:
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.send_header('Access-Control-Max-Age', '86400')
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers(); self.wfile.write(b)

    def do_OPTIONS(self):
        self.reply(204)

    def mang(self):
        """Băm địa chỉ mạng của người xem (IPv6 gộp theo /64), không lưu địa chỉ thật."""
        ip = ipaddress.ip_address(self.headers.get('CF-Connecting-IP') or self.client_address[0])
        if ip.version == 6:
            ip = ipaddress.ip_network((ip, 64), strict=False)
        return hashlib.sha256((time.strftime('%F') + MUOI + str(ip)).encode()).hexdigest()[:16]

    def do_GET(self):
        if self.path == '/api/ping':
            return self.reply(200, {'ok': True})
        m = re.fullmatch(r'/api/job/([\w-]{20,40})', self.path)
        j = JOBS.get(m.group(1)) if m else None
        if not j:
            return self.reply(404, {'error': 'Không tìm thấy lượt xem này'})
        self.reply(200, {k: v for k, v in j.items() if k != 't'})

    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        if self.path != '/api/read':
            return self.reply(404, {'error': 'not found'})
        if n > 8_000_000:
            self.close_connection = True
            return self.reply(413, {'error': 'Ảnh quá lớn'})
        body = self.rfile.read(n)
        try:
            d = json.loads(body); anh = {}
            for k in ('trai', 'phai'):
                raw = base64.b64decode(d[k].split(',', 1)[1])
                assert raw[:3] == b'\xff\xd8\xff'
                anh[k] = raw
        except Exception:
            return self.reply(400, {'error': 'Ảnh không hợp lệ'})
        mang = self.mang()
        with MU:
            now = time.time()
            for k in [k for k, v in JOBS.items() if now - v['t'] > 3600]:
                del JOBS[k]
            if sum(v['state'] == 'run' for v in JOBS.values()) >= 6:
                return self.reply(503, {'error': 'Đang có nhiều người xem, thử lại sau một phút'})
            het = dung_luot(mang)
            if het:
                return self.reply(429, {'error': het})
            i = secrets.token_urlsafe(18)
            job = JOBS[i] = {'state': 'run', 't': now, 'steps': {'trai': False, 'phai': False, 'so': False}}
        threading.Thread(target=chay, args=(job, anh, 'nu' if d.get('gioi') == 'nu' else 'nam', d.get('thuan')), daemon=True).start()
        self.reply(200, {'id': i})

    def log_message(self, fmt, *a):
        if '/api/job/' not in self.path if hasattr(self, 'path') else True:
            sys.stderr.write('%s %s\n' % (time.strftime('%H:%M:%S'), fmt % a)); sys.stderr.flush()


if __name__ == '__main__':
    port = int(sys.argv[sys.argv.index('--port') + 1]) if '--port' in sys.argv else 8110
    ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
