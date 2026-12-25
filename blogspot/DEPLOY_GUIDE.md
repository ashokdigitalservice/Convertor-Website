# ToolMitra — Blogspot (Blogger) Par Deploy Karne Ka Aasaan Tarika

Blogspot sirf single HTML/XML theme accept karta hai, aur React/Vite apps me PDF, Image Canvas, Print, Google Login aur fast assets hote hain. **Same-to-same** site Blogspot par live karne ke liye ye **2 sabse aasaan tarike** ready kiye gaye hain:

---

## Option 1 (Recommended — 100% Fast, Print, PDF, Google Login sab chalega)
1. Is project ka production build banayein:
   ```bash
   npm run build
   ```
   Isse `dist/` folder ban jayega (relative paths `base: './'` already set hai).
2. **`dist/`** folder ko **free** host karein — kisi bhi ek par:
   - **Netlify Drop**: https://app.netlify.com/drop par `dist/` folder drag & drop karein → turant free link mil jayega.
   - **Cloudflare Pages** ya **GitHub Pages** par bhi `dist/` upload kar sakte hain.
3. Ab **Blogger.com** kholein → apne blog me jayein → **Theme** → down arrow (`⌄`) → **Edit HTML**.
4. Project me bani file **`blogspot/ToolMitra-Blogger-Theme.xml`** ka pura code copy karke paste karein.
5. Usme **`YOUR_HOSTED_APP_URL`** ki jagah apna step 2 wala live URL daalein (jaise `https://toolmitra.netlify.app`).
6. **Save** dabayein — aapka `yourblog.blogspot.com` bilkul **same-to-same ToolMitra** jaisa full-screen khulega!

> **Firebase Note (agar Google Login / Cloud Save use karna ho):**
> Firebase Console → Authentication → Settings → Authorized domains me apna **Netlify/GitHub domain** aur **yourblog.blogspot.com** add kar dein.

---

## Option 2 (Standalone Single HTML File)
Agar aapko bina alag folder ke ek hi HTML file chahiye:
```bash
npm run build:blogspot
```
Isse `dist-blogspot/toolmitra-blogspot.html` ban jayegi jisme saara CSS aur JS ek hi file ke andar bundled hoga. Ise kisi bhi single-file static host ya custom page me seedha use kar sakte hain.

---

## Contact Details (Ready to edit anytime)
- File: `src/config/siteConfig.ts`
- Brand: `ToolMitra`
- Email: `ashokdigitalservice@gmail.com`
- Phone: `+91 89095 39884`
