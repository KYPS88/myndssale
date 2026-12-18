import { site } from "./site.ts";

// ร่างนโยบาย — ชีต 06 ระบุว่าต้องให้ผู้เชี่ยวชาญ/ฝ่ายกฎหมายตรวจก่อนเปิดใช้จริง
// แก้ไขเนื้อหาได้ที่ไฟล์นี้ (ใช้ HTML แบบง่าย)
const c = site.company;

export const POLICIES: Record<string, { title: string; html: string }> = {
  shipping: {
    title: "นโยบายการจัดส่ง",
    html: `
<h2>พื้นที่จัดส่ง</h2><p>จัดส่งทั่วประเทศไทย (ยังไม่รองรับการจัดส่งต่างประเทศ)</p>
<h2>ค่าจัดส่ง</h2><p>คิดค่าจัดส่งแบบเหมาจ่ายต่อคำสั่งซื้อ และส่งฟรีเมื่อยอดซื้อถึงขั้นต่ำที่กำหนด ค่าจัดส่งจะแสดงในหน้าตะกร้าและหน้าชำระเงินก่อนยืนยันคำสั่งซื้อทุกครั้ง</p>
<h2>ระยะเวลา</h2><p>ตัดรอบส่งสินค้าทุกวันเวลา 14:00 น. คำสั่งซื้อที่ชำระเงินแล้วก่อนเวลาตัดรอบจะจัดส่งภายในวันเดียวกัน กรุงเทพฯ และปริมณฑลได้รับภายใน 1–2 วันทำการ ต่างจังหวัด 2–3 วันทำการ พื้นที่ห่างไกล 3–5 วันทำการ</p>
<h2>การติดตามพัสดุ</h2><p>เมื่อจัดส่งแล้ว เลขพัสดุจะแสดงในหน้าสถานะคำสั่งซื้อ หรือสอบถามทาง LINE ${site.contact.lineId}</p>`,
  },
  returns: {
    title: "นโยบายการเปลี่ยน/คืนสินค้า",
    html: `
<h2>การเปลี่ยนไซซ์</h2><p>เปลี่ยนไซซ์ได้ภายใน 7 วันนับจากวันที่ได้รับสินค้า โดยสินค้าต้องอยู่ในสภาพเดิม ไม่ผ่านการใช้งานหรือซัก และป้ายสินค้ายังอยู่ครบ ลูกค้าเป็นผู้รับผิดชอบค่าจัดส่งสินค้ากลับ</p>
<h2>สินค้าชำรุด/ส่งผิด</h2><p>หากได้รับสินค้าชำรุดหรือไม่ตรงกับคำสั่งซื้อ กรุณาถ่ายวิดีโอขณะแกะพัสดุและแจ้งภายใน 3 วัน ร้านจะรับผิดชอบค่าจัดส่งและเปลี่ยนสินค้าให้</p>
<h2>ข้อยกเว้น</h2><ul><li>สินค้าลดราคาพิเศษ (Sale) และสินค้าของแถม ไม่รับเปลี่ยน/คืน ยกเว้นกรณีชำรุดจากการผลิต</li><li>สินค้าที่ผ่านการใช้งาน ซัก หรือดัดแปลงแล้ว</li></ul>
<h2>การคืนเงิน</h2><p>กรณีอนุมัติคืนเงิน จะคืนเงินผ่านช่องทางเดิมหรือโอนเข้าบัญชีลูกค้าภายใน 7–14 วันทำการหลังร้านได้รับสินค้าคืน</p>
<h2>ส่งสินค้าคืนที่</h2><p>${c.name}<br/>${c.address}</p>
<h2>การยกเลิกคำสั่งซื้อ</h2><p>ยกเลิกได้ก่อนสินค้าถูกแพ็กและจัดส่ง โดยติดต่อ LINE ${site.contact.lineId}</p>`,
  },
  terms: {
    title: "ข้อกำหนดและเงื่อนไขการสั่งซื้อ",
    html: `
<p>เว็บไซต์นี้ดำเนินการโดย ${c.name} เลขประจำตัวผู้เสียภาษี ${c.taxId} ที่อยู่ ${c.address}</p>
<h2>การสั่งซื้อ</h2><p>คำสั่งซื้อจะสมบูรณ์เมื่อร้านได้รับการชำระเงิน (หรือยืนยันคำสั่งซื้อแบบเก็บเงินปลายทาง) ร้านสงวนสิทธิ์ยกเลิกคำสั่งซื้อในกรณีสินค้าหมด ข้อมูลไม่ครบถ้วน หรือพบความผิดปกติ โดยจะคืนเงินเต็มจำนวน</p>
<h2>ราคา</h2><p>ราคาสินค้าเป็นสกุลเงินบาทและรวมภาษีมูลค่าเพิ่มแล้ว ราคาและโปรโมชั่นอาจเปลี่ยนแปลงได้โดยไม่ต้องแจ้งล่วงหน้า ทั้งนี้ไม่กระทบคำสั่งซื้อที่ยืนยันแล้ว</p>
<h2>ข้อผิดพลาดของข้อมูล</h2><p>หากพบราคาหรือข้อมูลสินค้าผิดพลาดอย่างชัดแจ้ง ร้านจะติดต่อลูกค้าเพื่อยืนยันหรือยกเลิกคำสั่งซื้อพร้อมคืนเงิน</p>
<h2>คูปองและโปรโมชั่น</h2><p>คูปองใช้ได้ตามเงื่อนไขที่ระบุ (ยอดขั้นต่ำ วันหมดอายุ จำนวนสิทธิ์) ใช้ได้ 1 โค้ดต่อคำสั่งซื้อ ไม่สามารถแลกเปลี่ยนเป็นเงินสด</p>
<h2>กฎหมายที่ใช้บังคับ</h2><p>ข้อกำหนดนี้อยู่ภายใต้กฎหมายแห่งราชอาณาจักรไทย</p>`,
  },
  privacy: {
    title: "นโยบายความเป็นส่วนตัว",
    html: `
<p>${c.name} ("บริษัท") ในฐานะผู้ควบคุมข้อมูลส่วนบุคคล ให้ความสำคัญกับการคุ้มครองข้อมูลส่วนบุคคลตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562</p>
<h2>ข้อมูลที่เก็บ</h2><ul><li>ชื่อ เบอร์โทรศัพท์ อีเมล ที่อยู่จัดส่ง และข้อมูลใบกำกับภาษี</li><li>ประวัติคำสั่งซื้อ</li><li>ข้อมูลการใช้งานเว็บไซต์ผ่านคุกกี้ (เฉพาะเมื่อได้รับความยินยอม)</li></ul>
<h2>วัตถุประสงค์</h2><ul><li>ดำเนินการตามคำสั่งซื้อ จัดส่ง และบริการหลังการขาย (ฐานสัญญา)</li><li>ออกเอกสารทางบัญชีและภาษี (ฐานหน้าที่ตามกฎหมาย)</li><li>ส่งข่าวสารและโปรโมชั่น (ฐานความยินยอม — ยกเลิกได้ทุกเมื่อ)</li><li>วิเคราะห์และปรับปรุงเว็บไซต์/โฆษณา (ฐานความยินยอม)</li></ul>
<h2>การเปิดเผยข้อมูล</h2><p>เปิดเผยเท่าที่จำเป็นแก่ผู้ให้บริการขนส่ง ผู้ให้บริการชำระเงิน และผู้ให้บริการระบบที่บริษัทใช้ ภายใต้สัญญาที่รักษาความลับ</p>
<h2>Lookbook และ AI ลองเสื้อ</h2><p>ข้อมูลส่วนสูง น้ำหนัก รูปร่าง สีผิว และรูปที่ท่านเลือกในหน้า Lookbook อยู่ในเบราว์เซอร์ของท่านเท่านั้น ไม่ถูกส่งมายังบริษัท หากท่านกด “ให้ AI ลองเสื้อให้” และให้ความยินยอม รูปของท่านจะถูกส่งไปยัง FASHN (fashn.ai) ผู้ให้บริการประมวลผลภาพในต่างประเทศ และผู้ให้บริการช่วงของ FASHN เพื่อสร้างภาพจำลองเพียงครั้งนั้น (ฐานความยินยอม) ผู้ให้บริการลบรูปเมื่อประมวลผลเสร็จ (ไม่เกิน 1 วัน) ภาพผลลัพธ์ลบภายใน 60 นาที และไม่นำไปฝึก AI บริษัทไม่เก็บรูปของท่าน เก็บเพียงรหัสสุ่มรายวันเพื่อจำกัดจำนวนครั้งที่ใช้ ท่านไม่ควรใช้รูปของบุคคลอื่นโดยไม่ได้รับอนุญาต</p>
<h2>ระยะเวลาเก็บ</h2><p>เก็บข้อมูลคำสั่งซื้อไม่เกิน 10 ปีตามกฎหมายบัญชี/ภาษี ข้อมูลการตลาดเก็บจนกว่าจะถอนความยินยอม</p>
<h2>สิทธิ์ของเจ้าของข้อมูล</h2><p>ท่านมีสิทธิ์ขอเข้าถึง แก้ไข ลบ ระงับ คัดค้าน ขอโอนย้ายข้อมูล และถอนความยินยอม ติดต่อได้ที่ LINE ${site.contact.lineId} หรือที่อยู่บริษัท ${c.address}</p>`,
  },
  cookies: {
    title: "นโยบายคุกกี้",
    html: `
<h2>คุกกี้ที่จำเป็น</h2><p>ใช้จดจำตะกร้าสินค้า รายการที่ชอบ ภาษาที่เลือก และการตั้งค่าความยินยอม — จำเป็นต่อการทำงานของเว็บไซต์</p>
<h2>สถิติการเข้าชมแบบไม่ระบุตัวตน</h2><p>เว็บไซต์นับจำนวนผู้เข้าชม หน้าสินค้าที่ถูกเปิดดู และการกดลิงก์ LINE รายวัน โดยไม่ใช้คุกกี้ ไม่เก็บ IP หรือข้อมูลที่ระบุตัวท่านได้ (ใช้รหัสแบบสุ่มที่เปลี่ยนทุกวัน) และใช้เพื่อปรับปรุงเว็บไซต์เท่านั้น</p>
<h2>คุกกี้เพื่อการวิเคราะห์และการตลาด</h2><p>Google Analytics และ Meta Pixel ใช้วัดผลการใช้งานและโฆษณา จะทำงานเฉพาะเมื่อท่านกด “ยอมรับทั้งหมด” เท่านั้น</p>
<h2>การเปลี่ยนการตั้งค่า</h2><p>ล้างคุกกี้/ข้อมูลเว็บไซต์ในเบราว์เซอร์ แล้วเลือกใหม่เมื่อแบนเนอร์แสดงอีกครั้ง</p>`,
  },
};

// คำแปลภาษาอังกฤษ (โหมด EN) — แปลเพื่อความสะดวก ฉบับภาษาไทยมีผลบังคับ · ชื่อและที่อยู่บริษัทคงเป็นภาษาไทยตามที่จดทะเบียน
const EN_NOTE = `<p><em>This English version is provided for convenience. If it differs from the Thai version, the Thai version prevails.</em></p>`;

export const POLICIES_EN: Record<string, { title: string; html: string }> = {
  shipping: {
    title: "Shipping policy",
    html: `${EN_NOTE}
<h2>Delivery area</h2><p>We deliver throughout Thailand (international delivery is not yet available).</p>
<h2>Shipping fee</h2><p>A flat shipping fee applies per order, and shipping is free once your order reaches the minimum amount. The shipping fee is always shown in the cart and at checkout before you confirm your order.</p>
<h2>Delivery time</h2><p>Orders are dispatched daily at 2:00 pm. Paid orders received before the cut-off ship the same day. Bangkok and surrounding provinces: 1–2 business days; other provinces: 2–3 business days; remote areas: 3–5 business days.</p>
<h2>Tracking</h2><p>Once shipped, the tracking number appears on your order status page, or ask us on LINE ${site.contact.lineId}.</p>`,
  },
  returns: {
    title: "Exchange & return policy",
    html: `${EN_NOTE}
<h2>Size exchanges</h2><p>You can exchange for another size within 7 days of receiving your order. Items must be in their original condition, unworn and unwashed, with all tags attached. The customer pays the return shipping.</p>
<h2>Damaged or wrong items</h2><p>If you receive a damaged item or one that doesn't match your order, please record a video while opening the parcel and tell us within 3 days. We will cover shipping and send a replacement.</p>
<h2>Exceptions</h2><ul><li>Special sale items and free gifts cannot be exchanged or returned, except for manufacturing defects.</li><li>Items that have been worn, washed or altered.</li></ul>
<h2>Refunds</h2><p>Approved refunds are made to the original payment method or by bank transfer within 7–14 business days after we receive the returned item.</p>
<h2>Return address</h2><p>${c.name}<br/>${c.address}</p>
<h2>Cancelling an order</h2><p>Orders can be cancelled before they are packed and shipped. Contact us on LINE ${site.contact.lineId}.</p>`,
  },
  terms: {
    title: "Terms & conditions of sale",
    html: `${EN_NOTE}
<p>This website is operated by ${c.name}, tax ID ${c.taxId}, address ${c.address}.</p>
<h2>Orders</h2><p>An order is complete once we receive payment (or confirm a cash-on-delivery order). We reserve the right to cancel an order if the item is out of stock, the details are incomplete or something irregular is found, in which case we refund in full.</p>
<h2>Prices</h2><p>Prices are in Thai baht and include VAT. Prices and promotions may change without notice; this does not affect orders already confirmed.</p>
<h2>Errors</h2><p>If a price or product detail is clearly wrong, we will contact you to confirm or cancel the order with a refund.</p>
<h2>Coupons and promotions</h2><p>Coupons apply under their stated conditions (minimum spend, expiry date, number of uses). One code per order. Coupons cannot be exchanged for cash.</p>
<h2>Governing law</h2><p>These terms are governed by the laws of the Kingdom of Thailand.</p>`,
  },
  privacy: {
    title: "Privacy policy",
    html: `${EN_NOTE}
<p>${c.name} ("the Company"), as data controller, protects your personal data in accordance with Thailand's Personal Data Protection Act B.E. 2562 (2019).</p>
<h2>Data we collect</h2><ul><li>Name, phone number, email, delivery address and tax invoice details</li><li>Order history</li><li>Website usage data via cookies (only with your consent)</li></ul>
<h2>Purposes</h2><ul><li>Processing orders, delivery and after-sales service (contract)</li><li>Issuing accounting and tax documents (legal obligation)</li><li>Sending news and promotions (consent — you can withdraw at any time)</li><li>Analysing and improving the website and advertising (consent)</li></ul>
<h2>Disclosure</h2><p>Data is shared only as needed with delivery providers, payment providers and the system providers the Company uses, under confidentiality agreements.</p>
<h2>Lookbook and AI try-on</h2><p>The height, weight, body shape, skin tone and photo you enter on the Lookbook page stay in your browser only and are not sent to the Company. If you press the AI try-on button and give consent, your photo is sent to FASHN (fashn.ai), an image-processing provider outside Thailand, and its sub-processors, to create that one image (consent). The provider deletes the photo when processing is finished (within 1 day), deletes the result within 60 minutes, and does not use it to train AI. The Company does not keep your photo; it keeps only a random daily code to limit the number of uses. Do not use another person's photo without their permission.</p>
<h2>Retention</h2><p>Order data is kept for up to 10 years under accounting and tax law. Marketing data is kept until you withdraw consent.</p>
<h2>Your rights</h2><p>You have the right to access, correct, delete, restrict, object to and port your data, and to withdraw consent. Contact us on LINE ${site.contact.lineId} or at the Company address ${c.address}.</p>`,
  },
  cookies: {
    title: "Cookie policy",
    html: `${EN_NOTE}
<h2>Essential cookies</h2><p>Used to remember your cart, wishlist, language and consent settings — needed for the website to work.</p>
<h2>Anonymous visit statistics</h2><p>The website counts daily visitors, product pages viewed and LINE link clicks without cookies. It does not store IP addresses or anything that identifies you (it uses a random code that changes every day), and the data is used only to improve the website.</p>
<h2>Analytics and marketing cookies</h2><p>Google Analytics and Meta Pixel measure usage and advertising. They run only if you press “Accept all”.</p>
<h2>Changing your choice</h2><p>Clear the cookies/site data in your browser, then choose again when the banner appears.</p>`,
  },
};

export function policyFor(lang: "th" | "en", slug: string): { title: string; html: string } | undefined {
  return (lang === "en" ? POLICIES_EN[slug] : undefined) ?? POLICIES[slug];
}
