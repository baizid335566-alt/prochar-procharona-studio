# প্রচার প্রচারণা রেকর্ডিং স্টুডিও — ডেমো ডেটা প্যাকেজ

এই প্যাকেজটি আপনার বর্তমান ওয়েবসাইট থেকে **সম্পূর্ণ আলাদা**। এতে থাকা ফাইলগুলো নতুন নামে/পাথে যোগ করা হয়েছে; আপনার `index.html`, CSS, JS বা অন্য কোনো মূল ফাইল পরিবর্তন করা হয়নি।

## প্যাকেজের ফাইল

1. **`studio-review-data.json`**
   - ৬৩টি ভিডিওর ডেমো ডেটা।
   - প্রতিটি ভিডিওতে Likes, Comments ও Shares কাউন্টার।
   - ১৮৯টি কাউন্টার সংখ্যাই আলাদা; কোনো সংখ্যা পুনরাবৃত্ত নয়।
   - ১১২টি নমুনা রিভিউ; প্রতিটিতে নাম, স্টার রেটিং, মন্তব্য, তারিখ ও সার্ভিসের নাম।
   - সব কাউন্টার ও রিভিউ স্পষ্টভাবে ডেমো/নমুনা হিসেবে চিহ্নিত।

2. **`studio-review-data.js`**
   - কোনো লাইব্রেরি ছাড়াই কাজ করা JavaScript মডিউল।
   - Like toggle, Comment dialog ও Share interaction।
   - ব্যবহারকারীর ডেমো ইন্টারঅ্যাকশন একই ব্রাউজারে `localStorage`-এ রাখা হয়।
   - সার্ভিস অনুযায়ী রিভিউ ফিল্টার এবং “আরও দেখুন” সুবিধা।
   - JSON ডাউনলোড ফাংশন: `StudioDemoData.downloadJson()`।

3. **`demo-preview.html`**
   - আলাদা পরীক্ষামূলক পেজ।
   - ভিডিওর পাশে Like/Comment/Share বাটন এবং রিভিউ তালিকা দেখায়।
   - JSON ডেটা ফাইল ডাউনলোডের বাটন আছে।
   - এটি আপনার আসল ওয়েবসাইটের বিকল্প নয়; শুধু প্রিভিউ/পরীক্ষার জন্য।

## GitHub-এ আপলোড

1. GitHub-এ আপনার ওয়েবসাইটের repository খুলুন।
2. `Add file` → `Upload files` নির্বাচন করুন।
3. এই প্যাকেজের `studio-review-data.json`, `studio-review-data.js`, `demo-preview.html` ও `STUDIO-DATA-README.md` আপলোড করুন।
4. Commit changes করুন।
5. `demo-preview.html` চালাতে GitHub Pages/আপনার হোস্টিংয়ে ফাইলগুলো একই ফোল্ডারে রাখুন।

## cPanel File Manager-এ আপলোড

`public_html`-এ একটি আলাদা ফোল্ডার তৈরি করতে পারেন, যেমন `studio-demo-data/`। ওই ফোল্ডারে JSON, JS ও `demo-preview.html` আপলোড করুন। এতে মূল ওয়েবসাইটের ফাইল অক্ষত থাকবে।

পরীক্ষার URL হবে:
`https://আপনার-ডোমেইন/studio-demo-data/demo-preview.html`

## আপনার ওয়েবসাইটে যুক্ত করার নমুনা

যে HTML পেজে রিভিউ/ইন্টারঅ্যাকশন দেখাতে চান, সেখানে প্রয়োজনীয় container বসান:

```html
<!-- ভিডিওর Like / Comment / Share বাটনের জায়গা -->
<div id="video-actions-01"></div>

<!-- নমুনা রিভিউ দেখানোর জায়গা -->
<section id="studio-demo-reviews"></section>

<script src="/studio-demo-data/studio-review-data.js"></script>
<script>
  StudioDemoData.load('/studio-demo-data/studio-review-data.json')
    .then(function () {
      StudioDemoData.renderVideoActionRail(
        '#video-actions-01',
        'vid-demo-01'
      );

      StudioDemoData.renderDemoReviews(
        '#studio-demo-reviews',
        { pageSize: 12 }
      );
    })
    .catch(function (error) {
      console.error('ডেমো ডেটা লোড হয়নি:', error);
    });
</script>
```

**গুরুত্বপূর্ণ:** `renderVideoActionRail()` নির্দিষ্ট ভিডিও আইডির জন্য অ্যাকশন রেল তৈরি করে। আপনার TikTok-style feed-এর প্রতিটি ভিডিওর পাশে আলাদা container দিয়ে সংশ্লিষ্ট `vid-demo-01`, `vid-demo-02` ইত্যাদি ID ব্যবহার করুন। এই মডিউল নিজে ভিডিও feed তৈরি বা ভিডিও প্লে করে না; এটি বিদ্যমান feed-এর পাশে ইন্টারঅ্যাকশন ও রিভিউ UI যোগ করে।

## নমুনা ডেটা সম্পর্কে সতর্কতা

এই কাউন্টার ও রিভিউগুলো বাস্তব গ্রাহক, অর্ডার, লাইক, মন্তব্য বা শেয়ারের প্রমাণ নয়। এগুলো কেবল UI/ডিজাইন প্রদর্শনের জন্য তৈরি। ওয়েবসাইটে দেখানোর সময় “নমুনা ডেটা” পরিচয় দৃশ্যমান রাখুন। বাস্তব গ্রাহক রিভিউ বা প্রকৃত engagement হিসেবে উপস্থাপন করবেন না।

## যাচাইয়ের ফলাফল

- ভিডিও: ৬৩টি
- রিভিউ: ১১২টি
- কাউন্টার: ১৮৯টি
- অনন্য কাউন্টার সংখ্যা: ১৮৯টি
- কাউন্টারে পুনরাবৃত্তি: নেই
- সব ভিডিও কাউন্টার ও রিভিউতে Demo flag: আছে
