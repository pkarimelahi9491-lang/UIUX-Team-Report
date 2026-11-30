import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const HERE = dirname(fileURLToPath(import.meta.url));
const IMAGES = join(HERE, "images");
const FONTS = join(HERE, "fonts");

const FONT_B64 = readFileSync(join(FONTS, "Vazirmatn[wght].woff2")).toString("base64");

const img = (name, mime, alt) => {
  const data = readFileSync(join(IMAGES, name)).toString("base64");
  return `<img src="data:${mime};base64,${data}" alt="${alt}" />`;
};

const SILENCE = img("smalvic-dishwasher-silence-wash.webp", "image/webp", "صفحه Silence Wash");
const AUTOWASH = img("smalvic-dishwasher-auto-wash.webp", "image/webp", "صفحه Auto Wash");
const AUTODOOR = img("smalvic-dishwasher-auto-open-door.webp", "image/webp", "صفحه Auto Open Door");
const FRIDGE_OVERVIEW = img("smalvic-fridge-product-overview.webp", "image/webp", "صفحه Product Overview");
const FRIDGE_VIBE = img("smalvic-fridge-pure-vibe.webp", "image/webp", "صفحه Pure Vibe");
const FRIDGE_COMPRESSOR = img("smalvic-fridge-compressor-type.webp", "image/webp", "صفحه Compressor Type");
const COOKING_FUEL = img("smalvic-cooking-fuel-system.webp", "image/webp", "صفحه Fuel System");
const COOKING_OVEN = img("smalvic-cooking-gas-oven-volume.webp", "image/webp", "صفحه Gas Oven Volume");
const COOKING_TIMER = img("smalvic-cooking-timer-flame.webp", "image/webp", "صفحه Timer Flame Number");
const PICT_SET1 = img("pictogram-technogaz-set-1.webp", "image/webp", "نمونه پیکتوگرام‌های تکنوگاز — بورد اول");
const PICT_SET2 = img("pictogram-technogaz-set-2.webp", "image/webp", "نمونه پیکتوگرام‌های تکنوگاز — بورد دوم");
const DAEWOO_SET = img("daewoo-pictogram-washer-set.webp", "image/webp", "پیکتوگرام‌های دوو — پارت سوم");
const ESNOVA_DESKTOP = img("esnova-fall-landing-1.webp", "image/webp", "لندینگ پاییزه اسنوا — نمای دسکتاپ");
const ESNOVA_TABLET = img("esnova-fall-landing-3.webp", "image/webp", "لندینگ پاییزه اسنوا — نمای تبلت");
const ESNOVA_MOBILE = img("esnova-fall-landing-2.webp", "image/webp", "لندینگ پاییزه اسنوا — نمای موبایل");
const ACADEMY_DESKTOP = img("academy-landing-desktop.webp", "image/webp", "لندینگ کارگاه دستورالعمل بی‌نظمی — نمای دسکتاپ");
const ACADEMY_MOBILE = img("academy-landing-mobile.webp", "image/webp", "لندینگ کارگاه دستورالعمل بی‌نظمی — نمای موبایل");

const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>گزارش پیشرفت ماهانه — آذر ۱۴۰۵</title>
<style>
  @font-face {
    font-family:"Vazirmatn";
    font-style:normal;
    font-weight:100 900;
    font-display:swap;
    src:url(data:font/woff2;base64,${FONT_B64}) format("woff2");
  }
  :root { --ink:#17181c; --muted:#666b76; --line:#e6e8ee; --accent:#d81f26; --bg:#f4f5f8; }
  * { box-sizing:border-box; }
  body { margin:0; padding:32px 16px 64px; background:var(--bg); color:var(--ink);
    font-family:"Vazirmatn","IRANSans",Tahoma,"Segoe UI",sans-serif; line-height:1.9; font-size:15px;
    font-feature-settings:"ss01" on; }
  .page { max-width:900px; margin:0 auto; background:#fff; border-radius:18px;
    padding:44px 46px 52px; box-shadow:0 12px 40px rgba(20,24,40,.08); }
  header.title { border-bottom:3px solid var(--accent); padding-bottom:18px; margin-bottom:26px; }
  h1 { margin:0 0 10px; font-size:27px; font-weight:800; letter-spacing:-.2px; }
  .meta { color:var(--muted); font-size:13px; line-height:2; }
  .meta b { color:var(--ink); font-weight:600; }
  h2 { font-size:19px; font-weight:700; margin:38px 0 14px; padding-right:12px; border-right:4px solid var(--accent); line-height:1.6; }
  h3 { font-size:16px; font-weight:700; margin:26px 0 8px; }
  p { margin:8px 0; }
  ul { margin:8px 0 12px; padding-right:22px; }
  li { margin:4px 0; }
  table { width:100%; border-collapse:collapse; margin:12px 0 18px; font-size:13.5px; }
  th, td { border:1px solid var(--line); padding:9px 11px; text-align:right; vertical-align:top; }
  th { background:#f7f8fb; font-weight:700; }
  tbody tr:nth-child(even) { background:#fcfcfe; }
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:10px; margin:14px 0 6px; }
  .stat { border:1px solid var(--line); border-radius:12px; padding:12px 14px; background:#fbfbfd; }
  .stat span { display:block; color:var(--muted); font-size:12px; }
  .stat strong { font-size:21px; font-weight:800; }
  figure { margin:0; }
  figure img { display:block; width:100%; height:auto; background:#fff; }
  figcaption { color:var(--muted); font-size:12px; margin-top:0; text-align:center; padding:8px 10px 10px; }
  figcaption strong { display:block; color:var(--ink); font-size:13px; line-height:1.6; font-weight:700; }
  figcaption span { display:block; font-size:11.5px; line-height:1.6; }
  .frame { border:1px solid var(--line); border-radius:10px; overflow:hidden; background:#fff;
    box-shadow:0 1px 3px rgba(20,24,40,.06); }
  .gallery { display:grid; grid-template-columns:repeat(3, 1fr); gap:14px; align-items:start; margin:14px 0 6px; }
  .sheets { display:grid; gap:14px; margin:14px auto 6px; max-width:540px; }
  .sheets figure img { width:100%; height:auto; display:block; background:#fff; }
  .device-gallery { display:grid; grid-template-columns:1.7fr 1fr .9fr; gap:14px; align-items:start; margin:14px 0 6px; }
  .device-gallery.two { grid-template-columns:4fr 1fr; max-width:560px; margin:14px auto 6px; }
  .device-frame { border:1px solid var(--line); border-radius:10px; overflow:hidden; background:#fff;
    box-shadow:0 1px 3px rgba(20,24,40,.06); }
  .device-frame .scroll { height:620px; overflow-y:auto; overscroll-behavior:contain; }
  .device-frame .scroll img { display:block; width:100%; height:auto; }
  .device-frame figcaption { padding:8px 10px 10px; }
  .hint { color:var(--muted); font-size:12px; margin:-4px 0 10px; }
  @media (max-width:720px) { .gallery { grid-template-columns:1fr 1fr; }
    .device-gallery, .device-gallery.two { grid-template-columns:1fr; } .device-frame .scroll { height:520px; } }
  @media (max-width:480px) { .gallery { grid-template-columns:1fr; } }
  .note { background:#fdf6f6; border:1px solid #f3d7d8; border-radius:12px; padding:12px 16px;
    font-size:13.5px; color:#6c2628; margin-top:14px; }
  code { background:#f2f3f7; border-radius:5px; padding:1px 6px; font-size:12.5px; direction:ltr; display:inline-block; }
  footer { margin-top:34px; padding-top:14px; border-top:1px solid var(--line); color:var(--muted); font-size:12px; }
  @media print {
    body { background:#fff; padding:0; }
    .page { box-shadow:none; border-radius:0; padding:0 8mm; max-width:none; }
    h2 { page-break-after:avoid; }
    figure { page-break-inside:avoid; }
  }
</style>
</head>
<body>
<div class="page">

<header class="title">
  <h1>گزارش پیشرفت ماهانه — آذر ۱۴۰۵</h1>
  <div class="meta">
    <div><b>دوره گزارش:</b> آذر ۱۴۰۵</div>
    <div><b>تاریخ تهیه:</b> ۸ آذر ۱۴۰۵</div>
    <div><b>آخرین به‌روزرسانی:</b> ۸ آذر ۱۴۰۵ — تکمیل ۱۰۰٪ لندینگ «کارگاه دستورالعمل بی‌نظمی»</div>
    <div><b>حوزه فعالیت:</b> طراحی گرافیک، کاتالوگ، لندینگ و پیکتوگرام</div>
  </div>
</header>

<h2>خلاصه مدیریتی</h2>
<p>در این دوره، تمرکز اصلی روی تکمیل سه کاتالوگ محصول (ظرفشویی، یخچال فریزر و کوکینگ) برند اسمالویچ، تحویل لندینگ پاییزه اسنوا و پیشبرد سفارش‌های پیکتوگرام تکنوگاز و دوو بوده است. دو کاتالوگ به مرحله تست و بازخورد رسیده‌اند، لندینگ پاییزه به‌طور کامل تحویل شده، سفارش پیکتوگرام تکنوگاز وارد فاز اول تحویل نمونه شده و طراحی UI/UX لندینگ «کارگاه دستورالعمل بی‌نظمی» نیز به‌طور کامل انجام شده است.</p>

<div class="stats">
  <div class="stat"><span>تکمیل و تحویل‌شده</span><strong>۲</strong></div>
  <div class="stat"><span>آماده تأیید نهایی</span><strong>۲</strong></div>
  <div class="stat"><span>در انتظار تأیید کارفرما</span><strong>۳</strong></div>
  <div class="stat"><span>در حال اجرا</span><strong>۱</strong></div>
</div>

<h2>جدول کلی وضعیت پروژه‌ها</h2>
<table>
  <thead><tr><th>#</th><th>پروژه</th><th>پیشرفت</th><th>وضعیت</th></tr></thead>
  <tbody>
    <tr><td>۱</td><td>طراحی کاتالوگ ظرفشویی اسمالویچ</td><td>۹۰٪</td><td>مرحله تست و بازخورد</td></tr>
    <tr><td>۲</td><td>طراحی کاتالوگ یخچال فریزر اسمالویچ</td><td>۹۰٪</td><td>مرحله تست و بازخورد</td></tr>
    <tr><td>۳</td><td>طراحی کاتالوگ کوکینگ اسمالویچ</td><td>۷۰٪</td><td>در حال اجرا</td></tr>
    <tr><td>۴</td><td>طراحی لندینگ پاییزه اسنوا</td><td>۱۰۰٪</td><td>تحویل‌شده</td></tr>
    <tr><td>۵</td><td>طراحی پیکتوگرام‌های تکنوگاز</td><td>۱۴۳ عدد شروع‌شده</td><td>فاز اول: ۱۰ عدد ارسال‌شده</td></tr>
    <tr><td>۶</td><td>پیکتوگرام‌های دوو — پارت سوم</td><td>بخشی انجام‌شده</td><td>در انتظار اعلام نظر</td></tr>
    <tr><td>۷</td><td>طراحی UI/UX لندینگ کارگاه دستورالعمل بی‌نظمی</td><td>۱۰۰٪</td><td>تکمیل‌شده</td></tr>
  </tbody>
</table>

<h2>جزئیات پروژه‌ها</h2>

<h3>۱) کاتالوگ ظرفشویی اسمالویچ — ۹۰٪</h3>
<ul>
  <li><b>وضعیت:</b> مرحله تست و بازخورد</li>
  <li><b>توضیح:</b> ساختار و صفحه‌آرایی کاتالوگ تکمیل شده و نسخه فعلی برای تست و دریافت بازخورد در اختیار کارفرما قرار دارد.</li>
</ul>

<h3>۲) کاتالوگ یخچال فریزر اسمالویچ — ۹۰٪</h3>
<ul>
  <li><b>وضعیت:</b> مرحله تست و بازخورد</li>
  <li><b>توضیح:</b> طراحی صفحات و چیدمان محتوا به پایان رسیده و در مرحله بازبینی قرار دارد.</li>
</ul>

<h3>۳) کاتالوگ کوکینگ اسمالویچ — ۷۰٪</h3>
<ul>
  <li><b>وضعیت:</b> در حال اجرا</li>
  <li><b>توضیح:</b> بخش عمده طراحی انجام شده و کار در حال پیشروی است.</li>
</ul>

<h3>۴) لندینگ پاییزه اسنوا — ۱۰۰٪</h3>
<ul>
  <li><b>وضعیت:</b> تکمیل و تحویل‌شده</li>
  <li><b>توضیح:</b> طراحی لندینگ پاییزه اسنوا به‌طور کامل انجام و تحویل شده است.</li>
  <li><b>تصاویر نهایی:</b> بخش «طراحی UI/UX لندینگ پاییزه اسنوا» در ادامه همین گزارش (نمای دسکتاپ، تبلت و موبایل).</li>
</ul>

<h3>۵) پیکتوگرام‌های تکنوگاز — ۱۴۳ عدد</h3>
<ul>
  <li><b>وضعیت:</b> در حال اجرا — فاز اول ارسال‌شده</li>
  <li><b>توضیح:</b> طراحی ۱۴۳ پیکتوگرام آغاز شده است. در مرحله اول، ۱۰ عدد جهت بررسی برای کارفرما ارسال شده است.</li>
  <li><b>نمونه‌ها:</b> بخش «نمونه پیکتوگرام‌های تکنوگاز» در ادامه همین گزارش (دو بورد، ۱۰ پیکتوگرام).</li>
</ul>

<h3>۶) پیکتوگرام‌های دوو — پارت سوم</h3>
<ul>
  <li><b>وضعیت:</b> در انتظار اعلام نظر</li>
  <li><b>توضیح:</b> بخشی از پارت سوم سفارشات پیکتوگرام دوو انجام شده و منتظر اعلام نظر کارفرما است.</li>
</ul>

<h3>۷) لندینگ کارگاه دستورالعمل بی‌نظمی — ۱۰۰٪</h3>
<ul>
  <li><b>وضعیت:</b> تکمیل‌شده</li>
  <li><b>توضیح:</b> طراحی UI/UX لندینگ «کارگاه دستورالعمل بی‌نظمی» (آکادمی شدو) به‌طور کامل انجام شده است.</li>
  <li><b>تصاویر نهایی:</b> بخش «طراحی UI/UX لندینگ کارگاه دستورالعمل بی‌نظمی» در ادامه همین گزارش، پس از لندینگ پاییزه اسنوا.</li>
</ul>

<h2>تصاویر</h2>

<h3>صفحات کاتالوگ ظرفشویی اسمالویچ — سری La Firma</h3>
<div class="gallery">
  <figure class="frame">
    ${AUTODOOR}
    <figcaption>
      <strong>Auto Open Door</strong>
      <span>خروج بخار آب و خشک شدن بهتر ظروف</span>
    </figcaption>
  </figure>
  <figure class="frame">
    ${AUTOWASH}
    <figcaption>
      <strong>Auto Wash</strong>
      <span>شستشوی هوشمند با تشخیص میزان کثیفی</span>
    </figcaption>
  </figure>
  <figure class="frame">
    ${SILENCE}
    <figcaption>
      <strong>Silence Wash</strong>
      <span>شستشوی بی‌صدای ظروف</span>
    </figcaption>
  </figure>
</div>

<h3>صفحات کاتالوگ یخچال فریزر اسمالویچ — سری La Firma</h3>
<div class="gallery">
  <figure class="frame">
    ${FRIDGE_COMPRESSOR}
    <figcaption>
      <strong>Compressor Type</strong>
      <span>اینورتر دیجیتال کم‌مصرف با رده انرژی A+</span>
    </figcaption>
  </figure>
  <figure class="frame">
    ${FRIDGE_VIBE}
    <figcaption>
      <strong>Pure Vibe</strong>
      <span>تصفیه هوای یخچال با فیلتر سه‌لایه</span>
    </figcaption>
  </figure>
  <figure class="frame">
    ${FRIDGE_OVERVIEW}
    <figcaption>
      <strong>Product Overview</strong>
      <span>معرفی محصول و مشخصات فنی</span>
    </figcaption>
  </figure>
</div>

<h3>صفحات کاتالوگ کوکینگ اسمالویچ — سری La Firma</h3>
<div class="gallery">
  <figure class="frame">
    ${COOKING_FUEL}
    <figcaption>
      <strong>Fuel System</strong>
      <span>سیستم گاز و مصرف انرژی</span>
    </figcaption>
  </figure>
  <figure class="frame">
    ${COOKING_OVEN}
    <figcaption>
      <strong>Gas Oven Volume</strong>
      <span>حجم فر گازی</span>
    </figcaption>
  </figure>
  <figure class="frame">
    ${COOKING_TIMER}
    <figcaption>
      <strong>Timer Flame Number</strong>
      <span>تایمر شعله</span>
    </figcaption>
  </figure>
</div>

<h3>نمونه پیکتوگرام‌های تکنوگاز — ۱۰ عدد فاز اول</h3>
<p class="hint">دو بورد تحویل‌شده به کارفرما برای تأیید سبک بصری؛ هر بورد شامل ۵ پیکتوگرام با عنوان فنی هر آیکون.</p>
<div class="sheets">
  <figure class="frame">
    ${PICT_SET1}
    <figcaption>
      <strong>بورد اول</strong>
      <span>Hot Surface Warning · Pizza Function · SABAF Italian Burners · Touch Control Panel · Touch Digital Display</span>
    </figcaption>
  </figure>
  <figure class="frame">
    ${PICT_SET2}
    <figcaption>
      <strong>بورد دوم</strong>
      <span>Adjustable Flame · Cast Iron Pan Support · Convection Fan (3) · Dual-Mode Wok Burner · High-Efficiency Burner</span>
    </figcaption>
  </figure>
</div>

<h3>طراحی پیکتوگرام‌های دوو پارت سوم — در حال اجرا</h3>
<p class="hint">نمونه پیکتوگرام‌های پارت سوم سفارش دوو (بخش انجام‌شده)؛ چهار آیکون با عنوان فنی هر آیکون.</p>
<div class="sheets">
  <figure class="frame">
    ${DAEWOO_SET}
    <figcaption>
      <strong>پیکتوگرام‌های ماشین لباسشویی</strong>
      <span>Direct Drive Motor (2) · Steam Wash (3) · Up to 13 kg Capacity · Washer &amp; Dryer</span>
    </figcaption>
  </figure>
</div>

<h3>طراحی UI/UX لندینگ پاییزه اسنوا</h3>
<p class="hint">صفحه فرود کمپین پاییزه اسنوا شامل هدر و منوی اصلی، هیرو «اسنوا دستت پُر رسید!»، مراحل دریافت جایزه، فرم ثبت‌نام و انتخاب محصولات، پیشنهادهای ویژه با قیمت‌های روز، فروشگاه‌های تجربه اسنوا، پرسش‌های پرتکرار و CTA نهایی — در سه اندازه نمایش.</p>
<div class="device-gallery">
  <figure class="device-frame">
    <div class="scroll">${ESNOVA_DESKTOP}</div>
    <figcaption>
      <strong>نمای دسکتاپ</strong>
      <span>۶۶۷ × ۱۶۰۰ پیکسل</span>
    </figcaption>
  </figure>
  <figure class="device-frame">
    <div class="scroll">${ESNOVA_TABLET}</div>
    <figcaption>
      <strong>نمای تبلت</strong>
      <span>۳۶۷ × ۱۶۰۰ پیکسل</span>
    </figcaption>
  </figure>
  <figure class="device-frame">
    <div class="scroll">${ESNOVA_MOBILE}</div>
    <figcaption>
      <strong>نمای موبایل</strong>
      <span>۱۵۶ × ۱۶۰۰ پیکسل</span>
    </figcaption>
  </figure>
</div>
<p class="hint">برای دیدن تمام صفحه، داخل هر كادر اسكرول كنید.</p>

<h3>طراحی UI/UX لندینگ کارگاه دستورالعمل بی‌نظمی</h3>
<p class="hint">صفحه فرود کارگاه «دستورالعمل بی‌نظمی» آکادمی شدو شامل هدر و منوی اصلی، هیرو «دستورالعمل بی‌نظمی: از ایده خام تا کارگاه حرفه‌ای»، سه ستون بنیان کارگاه، معرفی مدرس (سجاد بهجتی)، مسیر یادگیری دو روزه، مخاطبان کارگاه، خروجی عملی و مدرک پایان دوره، منابع تکمیلی، ابزارهای کارگاه و نقشه محل برگزاری.</p>
<div class="device-gallery two">
  <figure class="device-frame">
    <div class="scroll">${ACADEMY_DESKTOP}</div>
    <figcaption>
      <strong>نمای دسکتاپ</strong>
      <span>۴۲۰ × ۱۶۰۰ پیکسل</span>
    </figcaption>
  </figure>
  <figure class="device-frame">
    <div class="scroll">${ACADEMY_MOBILE}</div>
    <figcaption>
      <strong>نمای موبایل</strong>
      <span>۱۰۳ × ۱۶۰۰ پیکسل</span>
    </figcaption>
  </figure>
</div>
<p class="hint">برای دیدن تمام صفحه، داخل هر كادر اسكرول كنید.</p>

<h2>جمع‌بندی</h2>
<p>روند کلی پروژه‌ها مطلوب است: دو پروژه (لندینگ پاییزه اسنوا و لندینگ کارگاه دستورالعمل بی‌نظمی) به‌طور کامل انجام شده‌اند، دو کاتالوگ به ۹۰٪ پیشرفت و مرحله تست رسیده‌اند و دو سفارش پیکتوگرام در حال پیشروی هستند. گلوگاه اصلی این دوره، انتظار برای بازخورد کارفرما در سه پروژه است؛ دریافت سریع این بازخوردها امکان بستن پروژه‌های کاتالوگ در کوتاه‌ترین زمان ممکن را فراهم می‌کند.</p>

<footer>گزارش پیشرفت ماهانه — آذر ۱۴۰۵ · تصاویر: کاتالوگ ظرفشویی اسمالویچ (سری La Firma)</footer>

</div>
<script>
(function () {
  if (!/^https?:$/.test(location.protocol)) return;
  let current = null;
  async function check() {
    try {
      const r = await fetch("/version", { cache: "no-store" });
      if (!r.ok) return;
      const v = (await r.text()).trim();
      if (current === null) current = v;
      else if (v !== current) location.reload();
    } catch (err) { /* opened as a plain file: ignore */ }
  }
  setInterval(check, 1500);
  document.addEventListener("visibilitychange", check);
})();
</script>
</body>
</html>
`;

const out = join(HERE, "index.html");
writeFileSync(out, html, "utf-8");
writeFileSync(join(HERE, "monthly-report.html"), html, "utf-8");
console.log("written:", out, "+", join(HERE, "monthly-report.html"), Buffer.byteLength(html, "utf-8"), "bytes");
