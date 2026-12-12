export const LANGS = ["vi", "en", "cs"] as const;
export type Lang = (typeof LANGS)[number];
export const CURRENCIES = ["CZK", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const DEFAULT_LANG: Lang = "vi";
export const DEFAULT_CURRENCY: Currency = "CZK";
export const LANG_NAMES: Record<Lang, string> = { en: "English", cs: "Čeština", vi: "Tiếng Việt" };

const dict = {
  home: { vi: "Trang chủ", en: "Home", cs: "Domů" },
  loginToSeePrice: { vi: "Đăng nhập để xem giá", en: "Login to see the price", cs: "Přihlaste se k objednávka" },
  loginToOrder: { vi: "Đăng nhập để đặt hàng", en: "Login to order", cs: "Přihlaste se k objednávka" },
  sortBy: { vi: "Sắp xếp theo:", en: "Sort by:", cs: "Seřadit dle:" },
  sortByTitle: { vi: "Sắp xếp theo", en: "Sort by", cs: "Seřadit dle" },
  filter: { vi: "Lọc", en: "Filters", cs: "Filtr" },
  fDiscount: { vi: "Giảm giá", en: "Discount", cs: "Sleva" },
  fNew: { vi: "Hàng mới", en: "New", cs: "Nové produkty" },
  fStock: { vi: "Còn hàng", en: "In stock", cs: "Skladem" },
  noItems: {
    vi: "Không tìm thấy mục nào phù hợp với tiêu chí tìm kiếm",
    en: "No items found matching the search criteria",
    cs: "Žádné položky, které by splňovaly kritéria výběru nebyly nalezeny",
  },
  loadMore: { vi: "Xem thêm {n} sản phẩm", en: "Show another {n} products", cs: "Zobrazit dalších {n} produktů" },
  prev: { vi: "Trước", en: "Previous", cs: "Předchozí" },
  next: { vi: "Tiếp theo", en: "Next", cs: "Další" },
  signIn: { vi: "Đăng nhập", en: "Sign in", cs: "Přihlásit se" },
  register: { vi: "Đăng ký", en: "Register", cs: "Registrace" },
  email: { vi: "Email", en: "Email", cs: "Email" },
  password: { vi: "Mật khẩu", en: "Password", cs: "Heslo" },
  forgot: { vi: "Quên mật khẩu?", en: "Forgot your password?", cs: "Zapomněli jste heslo?" },
  remember: { vi: "Nhớ mật khẩu", en: "Remember me", cs: "Zapamatuj si mě" },
  noAccount: { vi: "Bạn chưa đăng ký tài khoản?", en: "Don't have an account?", cs: "Nemáte účet?" },
  noAccountText: {
    vi: "Tạo một tài khoản mới thật dễ dàng và chỉ mất ít hơn một phút.",
    en: "Creating a new account is easy and takes less than a minute.",
    cs: "Vytvoření nového účtu je snadné a zabere méně než minutu.",
  },
  registerNew: { vi: "Đăng ký tài khoản mới", en: "Register for a new account", cs: "Registrovat nový účet" },
  account: { vi: "Tài khoản", en: "Account", cs: "Účet" },
  myAccount: { vi: "Tài khoản của tôi", en: "My account", cs: "Můj účet" },
  signOut: { vi: "Đăng xuất", en: "Sign out", cs: "Odhlásit se" },
  profile: { vi: "Hồ sơ", en: "Profile details", cs: "Profil" },
  cartTitle: { vi: "Nội dung giỏ hàng", en: "Cart contents", cs: "Obsah košíku" },
  cartEmpty: { vi: "Giỏ hàng của bạn đang trống!", en: "Your cart is empty!", cs: "Váš košík je prázdný!" },
  continueShopping: { vi: "Tiếp tục mua hàng", en: "Continue shopping", cs: "Pokračovat v nákupu" },
  checkout: { vi: "Thanh toán", en: "Checkout", cs: "Pokladna" },
  total: { vi: "Tổng cộng", en: "Total", cs: "Celkem" },
  totalItems: { vi: "Tổng số sản phẩm", en: "Total products", cs: "Celkem položek" },
  qty: { vi: "Số lượng", en: "Quantity", cs: "Množství" },
  price: { vi: "Giá", en: "Price", cs: "Cena" },
  remove: { vi: "Xóa", en: "Remove", cs: "Odstranit" },
  inCart: { vi: "trong giỏ", en: "in cart", cs: "v košíku" },
  brands: { vi: "Nhãn hiệu", en: "Brands", cs: "Značka" },
  ourBrands: { vi: "Thương hiệu của chúng tôi", en: "Our Brands", cs: "Naše značky" },
  brandPrefix: { vi: "Nhãn hiệu", en: "Brand", cs: "Značka" },
  related: { vi: "Sản phẩm liên quan", en: "Related products", cs: "Související produkty" },
  info: { vi: "Thông tin", en: "Features", cs: "Vlastnosti" },
  description: { vi: "Mô tả sản phẩm", en: "Description", cs: "Popis" },
  findSimilar: { vi: "Tìm tương tự", en: "Find similar", cs: "Najít podobné" },
  expiry: { vi: "HSD", en: "Expiry", cs: "Trvanlivost" },
  ean: { vi: "EAN", en: "EAN", cs: "EAN" },
  brand: { vi: "Nhãn hiệu", en: "Brand", cs: "Značka" },
  viewAll: { vi: "Xem tất cả", en: "View all", cs: "Zobrazit vše" },
  daysLeftPre: { vi: "còn", en: "", cs: "zbývá" },
  daysLeftPost: { vi: "ngày nữa", en: "days left", cs: "dní" },
  miniGame: { vi: "Mini game", en: "Mini game", cs: "Mini game" },
  subscribe: { vi: "Đăng ký", en: "Subscribe", cs: "Odebírat" },
  searchResults: { vi: "Kết quả tìm kiếm", en: "Search results", cs: "Výsledky hledání" },
  searchNothing: { vi: "Không tìm thấy sản phẩm nào", en: "No products found", cs: "Nebyly nalezeny žádné produkty" },
  wishlist: { vi: "Danh sách yêu thích", en: "Wishlist", cs: "Můj seznam přání" },
  wishlistEmpty: { vi: "Danh sách yêu thích trống", en: "Your wishlist is empty", cs: "Seznam přání je prázdný" },
  cookieText: {
    vi: "Xin chào quý khách!<br/>Để phục vụ quý khách được tốt hơn, chúng tôi sẽ lưu trữ các thông tin về Cookies của quý khách. Quý khách hoàn toàn có thể tắt tính năng này bất cứ lúc nào nếu muốn.",
    en: "Hi! Could we please enable some additional services that require cookies? You can always change or withdraw your consent later.",
    cs: "Dobrý den!<br/>Abychom vám mohli lépe sloužit, ukládáme informace o cookies. Tuto funkci můžete kdykoli vypnout.",
  },
  cookieMore: { vi: "Xem chi tiết...", en: "Let me choose", cs: "Více informací..." },
  cookieOk: { vi: "Ok, không vấn đề gì!", en: "That's ok", cs: "V pořádku" },
  phoneHours: { vi: "T2–T6 08:00–17:00", en: "Mon–Fri 08:00–17:00", cs: "Po–Pá 08:00–17:00" },
  callback: { vi: "Yêu cầu gọi lại", en: "Request call", cs: "Požádat o hovor" },
  needLogin: { vi: "Vui lòng đăng nhập để xem trang này.", en: "Please sign in to view this page.", cs: "Pro zobrazení této stránky se přihlaste." },
  demoNote: {
    vi: "Bản demo: chưa nối hệ thống thật. Đăng nhập bằng email bất kỳ để xem giao diện sau đăng nhập (giá là giá mẫu).",
    en: "Demo: not connected to the real system. Sign in with any email to preview the logged-in UI (sample prices).",
    cs: "Demo: nepřipojeno ke skutečnému systému. Přihlaste se libovolným e-mailem (ukázkové ceny).",
  },
  pageSoon: { vi: "Nội dung trang này sẽ được chuyển sang ở bước dữ liệu.", en: "This page's content will be migrated in the data step.", cs: "Obsah této stránky bude přenesen v kroku migrace dat." },
  addToCart: { vi: "Thêm vào giỏ", en: "Add to cart", cs: "Do košíku" },
  orders: { vi: "Đơn hàng", en: "Orders", cs: "Objednávky" },
  notFound: { vi: "Không tìm thấy trang", en: "Page not found", cs: "Stránka nenalezena" },
} as const;

export type Key = keyof typeof dict;
export function t(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let s: string = dict[key][lang] ?? dict[key].vi;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

export const SORTS = [
  { key: "position", vi: "Theo danh mục", en: "By categories", cs: "Podle kategorií" },
  { key: "product-asc", vi: "Tên: A - Z", en: "from A to Z", cs: "Od A do Z" },
  { key: "product-desc", vi: "Tên: Z - A", en: "from Z to A", cs: "od Z do A" },
  { key: "timestamp-desc", vi: "Mới cập nhật", en: "Newest products", cs: "Nejnovější položky" },
  { key: "price-asc", vi: "Giá: Thấp - Cao", en: "Price: Low to High", cs: "Cena: Nízká až Vysoká" },
  { key: "price-desc", vi: "Giá: Cao - Thấp", en: "Price: High to Low", cs: "Cena: Vysoká až Nízká" },
  { key: "popularity-desc", vi: "Nhiều người xem", en: "Popular First", cs: "Populární" },
  { key: "bestsellers-desc", vi: "Bán chạy nhất", en: "Bestselling", cs: "Nejprodávanější" },
  { key: "discount-asc", vi: "Giảm giá: Ít - Nhiều", en: "Discount: Low to High", cs: "Sleva: Nízká až Vysoká" },
  { key: "discount-desc", vi: "Giảm giá: Nhiều - Ít", en: "Discount: High to Low", cs: "Sleva: Vysoká až Nízká" },
] as const;
