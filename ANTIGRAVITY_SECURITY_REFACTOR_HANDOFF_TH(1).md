# เอกสารส่งต่องานแก้ไขระบบให้ Antigravity

วันที่จัดทำ: 5 สิงหาคม 2026  
สถานะ: Security/Architecture Review Handoff  
ขอบเขต: แก้ความปลอดภัย ความถูกต้อง ความเสถียร และโครงสร้างโค้ดเท่านั้น

> ข้อจำกัดสำคัญ: งานนี้ห้ามเพิ่มหรือปรับปรุงความสามารถด้านการพนัน การรับเดิมพัน การคำนวณผลตอบแทน หรือการหลีกเลี่ยงข้อกำหนดทางกฎหมาย ให้ดำเนินการเฉพาะการลดความเสี่ยง ปกป้องข้อมูล และปรับโครงสร้างเชิงวิศวกรรม

## 1. ไฟล์ต้นทางที่รีวิว

- `app.js` — Frontend/UI logic ประมาณ 4,295 บรรทัด
- `db.js` — Local storage, auth, sync, backup และ business logic ประมาณ 1,684 บรรทัด
- `index.html` — UI markup ประมาณ 1,799 บรรทัด
- `server.js` — Node.js HTTP/API server ประมาณ 240 บรรทัด
- `package.json` — มีเพียง `jsdom` ใน devDependencies
- `server test neo.txt` — มีข้อมูลเข้าถึงเครื่องซึ่งถือเป็น secret

ตรวจ syntax ด้วย `node --check` แล้ว `app.js`, `db.js` และ `server.js` ผ่าน ไม่มี Syntax Error

## 2. เป้าหมายของงาน

1. ปิดช่องทางเข้าถึงข้อมูลโดยไม่ยืนยันตัวตน
2. ย้ายการตัดสินสิทธิ์ทั้งหมดไปไว้ที่ server
3. เลิกเก็บ PIN/รหัสผ่านแบบข้อความธรรมดา
4. ป้องกัน Stored XSS, path traversal, payload abuse และข้อมูลสูญหาย
5. ทำให้สถานะการบันทึกและ sync เชื่อถือได้
6. แยกไฟล์ขนาดใหญ่เป็นโมดูลที่ทดสอบได้
7. เพิ่ม automated tests และ security baseline

## 3. งานเร่งด่วนก่อนแก้โค้ด

### SEC-000: จัดการ secret ที่รั่วไหล

ไฟล์ `server test neo.txt` มีข้อมูล AnyDesk และรหัสผ่านแบบข้อความธรรมดา

สิ่งที่ต้องทำโดยผู้ดูแลระบบ:

- เปลี่ยน/ยกเลิกข้อมูลรับรองเดิมทันที
- นำไฟล์ออกจาก repository และตรวจประวัติ Git
- ห้ามนำค่าจากไฟล์นี้ไปใส่ source code, issue, log หรือ commit message
- ใช้ password manager/secret manager และจำกัดผู้เข้าถึง

เกณฑ์ผ่าน:

- secret เดิมใช้งานไม่ได้แล้ว
- secret scanning ไม่พบ credential ใน working tree และประวัติที่เผยแพร่
- `.gitignore` และเอกสารทีมระบุวิธีจัดการ secret

## 4. Backlog ตามลำดับความสำคัญ

### P0 — ต้องเสร็จก่อนเปิดใช้งานผ่านเครือข่าย

#### SEC-001: ทำ Authentication ที่ server

ปัญหา:

- API ไม่มี session/token ที่ server ตรวจสอบ
- `db.js:getAuthUser()` คืนค่า Master เมื่อไม่มีสถานะล็อกอิน
- มี offline fallback ที่ยอมรับ Master PIN แบบ hard-code

งานแก้:

- สถานะเริ่มต้นต้องเป็น `guest` และไม่มีสิทธิ์ admin
- สร้าง server-side session หลังล็อกอิน
- แนะนำ cookie: `HttpOnly`, `Secure` ใน production, `SameSite=Strict`
- เพิ่ม endpoint `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- หาก server ใช้งานไม่ได้ ให้ fail-closed ห้าม fallback เป็น Master
- ห้ามเชื่อ `role`, `agentId`, `submittedBy` ที่ client ส่งมา

เกณฑ์ผ่าน:

- เปิดหน้าใหม่/ล้าง storage แล้วเป็น guest
- แก้ค่า role ใน DevTools แล้วไม่เพิ่มสิทธิ์
- session หมดอายุหรือ logout แล้ว endpoint ป้องกันตอบ `401`
- client ทั่วไปเรียก endpoint admin แล้วตอบ `403`

#### SEC-002: ทำ Authorization ครบทุก endpoint

สร้าง middleware เช่น `requireAuth` และ `requireRole('admin')`

สิทธิ์ขั้นต่ำ:

| Endpoint | สิทธิ์ |
|---|---|
| `/api/auth/login` | Public พร้อม rate limit |
| `/api/auth/me`, `/api/auth/logout` | Authenticated |
| `/api/agents/list/create/update` | Admin เท่านั้น |
| `/api/vault/backup/list` | Admin เท่านั้น |
| `/api/slips/submit` | Authenticated |
| `/api/slips/sync` | Authenticated และกรองตาม owner จาก session |

เกณฑ์ผ่าน:

- มี integration test ครบกรณี `401/403/200`
- query string ไม่สามารถสวมบทบาทเป็นผู้ใช้อื่น
- frontend hiding ไม่ถูกนับเป็น authorization

#### SEC-003: จัดเก็บรหัสผ่านอย่างปลอดภัย

ปัญหา:

- PIN ถูก hard-code หลายตำแหน่งและเก็บ plaintext
- `/api/agents/list` ส่ง PIN กลับ frontend
- UI บอก default PIN ใน error message

งานแก้:

- ใช้ Argon2id หรือ bcrypt สำหรับ hash
- ห้ามเก็บหรือส่ง PIN เดิมกลับหลังสร้างบัญชี
- response ใช้ DTO/serializer ที่ตัด `passwordHash`, `pin`, secret fields
- บังคับตั้งรหัสเริ่มต้นจาก environment/ขั้นตอน setup ที่ปลอดภัย
- เพิ่ม rate limit และ temporary lockout
- ใช้ error กลางที่ไม่เปิดเผยว่าชื่อผู้ใช้หรือรหัสส่วนใดผิด

เกณฑ์ผ่าน:

- ค้นหา source และข้อมูลจัดเก็บแล้วไม่พบ default PIN
- API list ไม่มี field ที่เป็น credential
- database ไม่มี plaintext password/PIN
- มี test สำหรับ rate limit และ lockout

#### SEC-004: ป้องกัน Stored XSS

จุดเสี่ยงอยู่ใน `app.js` ที่ประกอบข้อมูลผู้ใช้ผ่าน template string แล้วใส่ `innerHTML` เช่น role badge, slip list, archive notes, agent name/username และตารางต่าง ๆ

งานแก้:

- ใช้ `textContent`, `createElement` และ event listener
- เลิก inline `onclick`
- หากต้อง render HTML จริง ให้ผ่าน sanitizer ที่ได้รับการดูแล
- validate และจำกัดความยาว input ที่ server ด้วย
- เพิ่ม Content Security Policy หลังเลิก inline handler/style ในส่วนสำคัญ

เกณฑ์ผ่าน:

- test payload HTML/script ถูกแสดงเป็นข้อความ ไม่ execute
- ไม่มีข้อมูลจากผู้ใช้ถูกต่อเข้า `innerHTML` โดยตรง
- CSP report ไม่มี violation จากโค้ดหลัก

#### SEC-005: แก้ Backup filename/path และจำกัด request body

งานแก้:

- ให้ server สร้างชื่อ backup เองด้วย UUID/timestamp
- หากรับชื่อจากผู้ใช้ ให้ใช้ `path.basename`, allowlist และบังคับนามสกุล
- resolve path แล้วตรวจว่ายังอยู่ใต้ backup directory
- จำกัด request body และตอบ `413` เมื่อเกินกำหนด
- parse JSON ผิดต้องตอบ `400` ไม่ใช่แปลงเป็น `{}`
- ไม่เก็บภาพ Base64 ขนาดใหญ่ใน JSON; แยกพื้นที่เก็บไฟล์และ validate MIME/size

เกณฑ์ผ่าน:

- filename ที่มี path separator หรือ traversal ถูกปฏิเสธ
- payload เกินกำหนดตอบ `413`
- malformed JSON ตอบ `400`
- server process ไม่ใช้หน่วยความจำเพิ่มแบบไร้ขอบเขต

### P1 — ความถูกต้องและความทนทานของข้อมูล

#### DATA-001: Server-side validation และ ownership

- ใช้ schema validation เช่น Zod/Joi/Ajv
- กำหนดชนิด, required fields, enum, length และ numeric bounds
- สร้าง `id`, `createdAt`, owner/agent จาก server session
- คำนวณยอดรวมใหม่ที่ server แทนการเชื่อค่าจาก browser
- ปฏิเสธ unknown fields เมื่อเหมาะสม
- เพิ่ม idempotency key ป้องกันการบันทึกซ้ำ

เกณฑ์ผ่าน:

- ข้อมูลชนิดผิด/เกินช่วงตอบ `400`
- client ปลอม owner หรือยอดรวมไม่ได้
- ส่ง request เดิมซ้ำด้วย idempotency key แล้วไม่เกิด record ซ้ำ

#### DATA-002: เปลี่ยน JSON file เป็น transactional datastore

- หยุด read/modify/write JSON ทั้งก้อนด้วย synchronous filesystem API
- ใช้ SQLite สำหรับ single-machine deployment หรือ PostgreSQL สำหรับหลาย instance
- ใช้ transaction และ constraints เช่น unique username และ unique record ID
- ทำ migration และ backup/restore test

เกณฑ์ผ่าน:

- concurrent writes ไม่ทำข้อมูลหาย
- process หยุดระหว่าง write แล้วฐานข้อมูลไม่เสีย
- migration ทดสอบกับสำเนาข้อมูลก่อนใช้งานจริง

#### DATA-003: ออกแบบ Offline Sync ใหม่

- `submitSlipOnline()` ต้องตรวจ `response.ok` และ await ผลลัพธ์
- UI แยกสถานะ `pending`, `synced`, `failed`
- ใช้ `crypto.randomUUID()` สำหรับ client operation ID
- retry ด้วย exponential backoff และจำกัดจำนวนครั้ง
- ทำ conflict strategy ด้วย version/`updatedAt`
- ห้ามแสดง “สำเร็จ” ก่อน server ยืนยัน หากงานต้องยืนยันจาก server

เกณฑ์ผ่าน:

- network error แสดงสถานะถูกต้อง
- reconnect แล้ว sync ได้โดยไม่สร้างรายการซ้ำ
- conflict มีผลลัพธ์ deterministic และมี test

#### DATA-004: Backup encryption และ restore safety

- เลิกใช้ XOR + Base64 ซึ่งไม่ใช่ encryption ที่ปลอดภัย
- ใช้ authenticated encryption เช่น AES-GCM
- derive key จาก passphrase ด้วยวิธีมาตรฐาน พร้อม random salt/IV
- validate schema และ checksum/authentication ก่อนเปลี่ยนข้อมูลจริง
- ห้าม `localStorage.clear()` ก่อน validate ครบ
- ทำ snapshot/rollback เมื่อ restore ล้มเหลว

เกณฑ์ผ่าน:

- ใส่ passphrase ผิดหรือไฟล์ถูกแก้ไขแล้ว restore ไม่แตะข้อมูลเดิม
- restore ผ่าน schema version migration
- มี automated tests สำหรับ round-trip, wrong key, corrupted file และ rollback

#### DATA-005: ปรับการลบข้อมูลให้มีขอบเขต

- ลบเฉพาะ key ที่ขึ้นต้นด้วย namespace ของแอป ไม่ใช้ `localStorage.clear()`
- แสดงให้ชัดว่าลบ local, server หรือทั้งสองส่วน
- ใช้ confirmation หลายขั้นตอนและ audit log สำหรับการลบระดับ admin
- endpoint ฝั่ง server ต้องตรวจ auth/role และใช้ transaction

### P2 — Refactor และมาตรฐานโครงการ

#### ARCH-001: แยกโมดูล frontend

แยก `app.js` และ `db.js` อย่างน้อยเป็น:

```text
src/
  api/client.js
  auth/session.js
  storage/local-store.js
  validation/schemas.js
  sync/sync-service.js
  backup/vault-service.js
  ui/components/
  ui/pages/
  utils/
```

หลักการ:

- UI ไม่เรียก `localStorage` โดยตรง
- API client รับผิดชอบ HTTP/error normalization
- auth state มี source of truth เดียว
- pure calculation functions แยกออกเพื่อ unit test
- หลีกเลี่ยง global `window.*`

#### ARCH-002: ปรับ `package.json` และ tooling

เพิ่ม scripts อย่างน้อย:

- `dev`
- `start`
- `test`
- `test:integration`
- `lint`
- `format:check`
- `security:check`

เพิ่ม ESLint, Prettier, test runner และ lockfile ที่ commit แล้ว ล็อก Node version ที่รองรับ และแยก production/dev dependencies ให้ถูกต้อง

#### UI-001: Security headers และ dependency hygiene

- กำหนด CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`
- ป้องกัน framing ด้วย `frame-ancestors` ใน CSP
- จำกัด CORS เฉพาะ origin ที่กำหนด
- ล็อก CDN dependency versions และใช้ SRI หรือ bundle dependencies ภายใน build
- ไม่เปิดเผย stack trace และ internal error ต่อผู้ใช้

#### UI-002: Accessibility และ HTML cleanup

- เปลี่ยน `<marquee>` เป็น semantic element + CSS animation
- รองรับ `prefers-reduced-motion`
- modal มี `role="dialog"`, `aria-modal`, focus trap, Escape close และ focus return
- ลด inline styles/handlers
- form errors แสดงใกล้ input และประกาศผ่าน `aria-live`
- ตรวจ keyboard navigation และ contrast

## 5. Definition of Done รวม

งานถือว่าเสร็จเมื่อ:

- ไม่มี hard-coded credential หรือ plaintext PIN
- ผู้ใช้ที่ไม่ได้ล็อกอินไม่มีสิทธิ์ admin โดยค่าเริ่มต้น
- server ตรวจ auth และ role ทุก protected endpoint
- API ไม่คืน secret fields
- XSS regression tests ผ่าน
- path traversal, oversized body และ malformed JSON tests ผ่าน
- concurrent writes และ sync retry ไม่ทำข้อมูลซ้ำหรือสูญหาย
- backup restore มี authenticated encryption และ rollback
- `npm test`, integration tests และ lint ผ่านทั้งหมด
- มี `.env.example` ที่มีเฉพาะชื่อ configuration ไม่ใส่ค่าจริง
- README อธิบาย setup, migration, security assumptions และ rollback
- ทำ security review รอบสุดท้ายก่อน deploy

## 6. ข้อห้ามสำหรับการแก้ไข

- ห้ามนำ credential จากไฟล์ข้อความไปใช้ทดสอบหรือบันทึกซ้ำ
- ห้ามคง default admin PIN ใน source/client bundle
- ห้ามใช้ client-side role เป็นหลักฐานสิทธิ์
- ห้ามแก้ปัญหาด้วยการซ่อนปุ่มเพียงอย่างเดียว
- ห้ามเก็บข้อมูลสำคัญใน `localStorage` โดยถือว่าปลอดภัย
- ห้ามเรียก XOR/Base64 ว่า encryption
- ห้ามเปิด CORS `*` ใน production
- ห้ามเพิ่มความสามารถหรือปรับปรุงกลไกที่สนับสนุนการพนัน

## 7. รูปแบบรายงานกลับหลัง Antigravity แก้เสร็จ

ให้ส่งกลับ:

1. รายการไฟล์ที่แก้และสรุปเหตุผล
2. ตาราง mapping ระหว่าง Ticket ID กับ commit/file
3. ผล `lint`, unit test และ integration test
4. หลักฐานทดสอบ `401`, `403`, XSS, path traversal และ request limit
5. ขั้นตอน migration และ rollback
6. รายการ known limitations ที่ยังเหลือ
7. ยืนยันว่าไม่มี secret ถูก commit และ credential เดิมถูก rotate โดยผู้ดูแลแล้ว

## 8. Prompt สั้นสำหรับส่งให้ Antigravity

```text
อ่านเอกสาร ANTIGRAVITY_SECURITY_REFACTOR_HANDOFF_TH.md และแก้โครงการตามลำดับ SEC-000 ถึง P2 โดยเริ่มจาก P0 ก่อน ห้ามเพิ่มหรือปรับปรุงความสามารถด้านการพนัน ให้ทำเฉพาะ security hardening, data integrity, reliability, accessibility และ code refactor

ก่อนแก้ให้ตรวจ working tree และสร้างรายการไฟล์ที่จะกระทบ ห้ามนำ credential ในไฟล์ข้อความไปใช้หรือพิมพ์ซ้ำ ระหว่างทำให้รักษาพฤติกรรม UI ที่ไม่เกี่ยวกับความเสี่ยงไว้ หลังแก้ให้รัน lint, unit tests และ integration tests แล้วรายงานผลตามหัวข้อที่ 7 หากมีงานใดต้องเปลี่ยน architecture หรือทำ migration ให้เสนอแผนและ rollback ก่อนดำเนินการกับข้อมูลจริง
```

