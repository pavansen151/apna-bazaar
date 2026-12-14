/* Apna Bazaar – English / Hindi dictionary (data-i18n). */
(function () {
  var D = {
    // nav
    home: ['Home', 'होम'], categories: ['Categories', 'श्रेणियाँ'], search: ['Search', 'खोजें'], cart: ['Cart', 'कार्ट'],
    account: ['Account', 'खाता'], wishlist: ['Wishlist', 'पसंदीदा'], orders: ['My Orders', 'मेरे ऑर्डर'], lists: ['Shopping Lists', 'खरीदारी सूची'],
    rewards: ['Rewards', 'रिवॉर्ड्स'], coupons: ['Coupons', 'कूपन'], contact: ['Contact Us', 'संपर्क करें'], login: ['Login', 'लॉगिन'],
    register: ['Register', 'रजिस्टर'], logout: ['Logout', 'लॉगआउट'], tracking: ['Track Order', 'ऑर्डर ट्रैक करें'], checkout: ['Checkout', 'चेकआउट'],
    // header
    delivering_to: ['Delivering to', 'डिलीवरी'], location_line: ['Baran, Rajasthan · 5–6 km radius', 'बारां, राजस्थान · 5–6 किमी दायरा'],
    search_ph: ['Search for atta, dal, oil, masala…', 'आटा, दाल, तेल, मसाला खोजें…'], demo_strip: ['Client presentation DEMO · Free delivery within 5–6 km · UPI & COD', 'क्लाइंट प्रेज़ेंटेशन डेमो · 5–6 किमी में मुफ़्त डिलीवरी · UPI और कैश ऑन डिलीवरी'],
    delivery_eta: ['Delivery in 30–45 min', '30–45 मिनट में डिलीवरी'], hi_user: ['Hi', 'नमस्ते'], guest: ['Guest', 'मेहमान'],
    // home
    shop_by_category: ['Shop by Category', 'श्रेणी अनुसार खरीदें'], best_sellers: ['Best Sellers', 'सबसे ज़्यादा बिकने वाले'], todays_deals: ["Today's Deals", 'आज के ऑफ़र'],
    combo_offers: ['Combo Offers', 'कॉम्बो ऑफ़र'], recommended: ['Recommended for You', 'आपके लिए सुझाव'], recently_viewed: ['Recently Viewed', 'हाल ही में देखे गए'],
    see_all: ['See all', 'सभी देखें'], deals_end_in: ['Deals end in', 'ऑफ़र खत्म होंगे'], shop_now: ['Shop Now', 'अभी खरीदें'],
    hero1_t: ['Monthly ration, delivered fresh', 'महीने का राशन, ताज़ा डिलीवर'], hero1_s: ['Atta, dal, oil & masale from brands you trust – at your doorstep in Baran.', 'भरोसेमंद ब्रांड का आटा, दाल, तेल और मसाले – बारां में आपके दरवाज़े तक।'],
    hero2_t: ['Free delivery within 5–6 km', '5–6 किमी में मुफ़्त डिलीवरी'], hero2_s: ['Order by 8 PM, get it the same day. Pay by UPI or Cash on Delivery.', 'रात 8 बजे तक ऑर्डर करें, उसी दिन पाएँ। UPI या कैश ऑन डिलीवरी से भुगतान।'],
    hero3_t: ['Combo savings up to ₹196', 'कॉम्बो पर ₹196 तक की बचत'], hero3_s: ['Atta 10 kg + Oil 1 L + Sugar 5 kg at just ₹849.', 'आटा 10 किलो + तेल 1 लीटर + चीनी 5 किलो सिर्फ़ ₹849 में।'],
    usp_free: ['Free delivery', 'मुफ़्त डिलीवरी'], usp_free_s: ['within 5–6 km', '5–6 किमी के अंदर'], usp_pay: ['UPI & COD', 'UPI और COD'], usp_pay_s: ['pay your way', 'जैसे चाहें भुगतान'],
    usp_fresh: ['Fresh stock', 'ताज़ा स्टॉक'], usp_fresh_s: ['sealed & checked', 'सील और जाँचा हुआ'], usp_local: ['Local store', 'लोकल दुकान'], usp_local_s: ['proudly Baran', 'गर्व से बारां'],
    rv_empty: ['Products you view will show up here.', 'आप जो प्रोडक्ट देखेंगे वे यहाँ दिखेंगे।'],
    list_promo_t: ['Make your monthly list once', 'महीने की सूची एक बार बनाएँ'], list_promo_s: ['Save your regular ration as a list and add it to cart in one tap every month.', 'अपना नियमित राशन सूची में सेव करें और हर महीने एक टैप में कार्ट में डालें।'],
    create_list: ['Create a list', 'सूची बनाएँ'],
    // product
    add: ['ADD', 'जोड़ें'], add_to_cart: ['Add to Cart', 'कार्ट में डालें'], buy_now: ['Buy Now', 'अभी खरीदें'], added: ['Added to cart', 'कार्ट में जोड़ा गया'],
    off: ['OFF', 'छूट'], you_save: ['You save', 'आपकी बचत'], mrp: ['MRP', 'एमआरपी'], incl_taxes: ['Inclusive of all taxes', 'सभी करों सहित'],
    select_size: ['Select pack size', 'पैक साइज़ चुनें'], quantity: ['Quantity', 'मात्रा'], highlights: ['Product details', 'प्रोडक्ट विवरण'],
    brand: ['Brand', 'ब्रांड'], category: ['Category', 'श्रेणी'], ratings_reviews: ['Ratings & Reviews', 'रेटिंग और समीक्षाएँ'], write_review: ['Write a review', 'समीक्षा लिखें'],
    your_name: ['Your name', 'आपका नाम'], your_review: ['Your review', 'आपकी समीक्षा'], submit_review: ['Submit review', 'समीक्षा भेजें'],
    review_saved: ['Review added (saved on this device – DEMO)', 'समीक्षा जोड़ी गई (इस डिवाइस पर सेव – डेमो)'], you_may_like: ['You may also like', 'आपको यह भी पसंद आ सकता है'],
    check_delivery: ['Check delivery', 'डिलीवरी जाँचें'], pincode: ['Pincode', 'पिनकोड'], check: ['Check', 'जाँचें'],
    in_combo: ["What's in the combo", 'कॉम्बो में क्या है'], reviews_word: ['reviews', 'समीक्षाएँ'], verified_buyer: ['Verified buyer', 'प्रमाणित ग्राहक'],
    wishlist_add: ['Added to wishlist', 'पसंदीदा में जोड़ा'], wishlist_remove: ['Removed from wishlist', 'पसंदीदा से हटाया'],
    add_to_list: ['Add to list', 'सूची में जोड़ें'], free_delivery_note: ['Free delivery within 5–6 km · UPI & COD', '5–6 किमी में मुफ़्त डिलीवरी · UPI और COD'],
    // category / filters
    filters: ['Filters', 'फ़िल्टर'], sort_by: ['Sort by', 'क्रम'], relevance: ['Relevance', 'प्रासंगिकता'], price_low: ['Price: Low to High', 'कीमत: कम से ज़्यादा'],
    price_high: ['Price: High to Low', 'कीमत: ज़्यादा से कम'], discount: ['Discount', 'छूट'], rating: ['Rating', 'रेटिंग'], price_range: ['Price range', 'कीमत सीमा'],
    clear_all: ['Clear all', 'सब हटाएँ'], apply: ['Apply', 'लागू करें'], products_found: ['products', 'प्रोडक्ट'], all_products: ['All Products', 'सभी प्रोडक्ट'],
    no_products: ['No products match these filters.', 'इन फ़िल्टर से कोई प्रोडक्ट नहीं मिला।'], min: ['Min', 'न्यूनतम'], max: ['Max', 'अधिकतम'], rating_4: ['4★ & above', '4★ और ऊपर'],
    show_results: ['Show results', 'परिणाम देखें'],
    // search
    results_for: ['Results for', 'परिणाम:'], popular_searches: ['Popular searches', 'लोकप्रिय खोजें'], no_results: ['No results found. Try “atta”, “dal” or “chai”.', 'कोई परिणाम नहीं। “आटा”, “दाल” या “चाय” खोजें।'],
    search_title: ['Search Apna Bazaar', 'अपना बाज़ार में खोजें'],
    // cart
    my_cart: ['My Cart', 'मेरा कार्ट'], items: ['items', 'आइटम'], cart_empty: ['Your cart is empty', 'आपका कार्ट खाली है'], cart_empty_s: ['Add atta, dal, oil and more – free delivery within 5–6 km.', 'आटा, दाल, तेल और बहुत कुछ जोड़ें – 5–6 किमी में मुफ़्त डिलीवरी।'],
    start_shopping: ['Start shopping', 'खरीदारी शुरू करें'], remove: ['Remove', 'हटाएँ'], apply_coupon: ['Apply coupon', 'कूपन लगाएँ'], coupon_ph: ['Enter coupon code', 'कूपन कोड डालें'],
    bill_summary: ['Bill Summary', 'बिल सारांश'], mrp_total: ['MRP total', 'एमआरपी कुल'], product_discount: ['Product discount', 'प्रोडक्ट छूट'], coupon_discount: ['Coupon discount', 'कूपन छूट'],
    delivery_fee: ['Delivery fee', 'डिलीवरी शुल्क'], free: ['FREE', 'मुफ़्त'], to_pay: ['To pay', 'कुल भुगतान'], total_savings: ['Total savings', 'कुल बचत'],
    proceed_checkout: ['Proceed to Checkout', 'चेकआउट करें'], view_cart: ['View cart', 'कार्ट देखें'], coupon_applied: ['Coupon applied', 'कूपन लग गया'], coupon_invalid: ['Invalid coupon code', 'गलत कूपन कोड'],
    coupon_min: ['Add more items to use this coupon. Minimum order', 'यह कूपन इस्तेमाल करने के लिए और सामान जोड़ें। न्यूनतम ऑर्डर'], available_coupons: ['Available coupons', 'उपलब्ध कूपन'],
    add_for_free_delivery: ['more for FREE delivery', 'और जोड़ें, मुफ़्त डिलीवरी पाएँ'], free_delivery_unlocked: ['Yay! FREE delivery unlocked', 'वाह! मुफ़्त डिलीवरी मिल गई'],
    removed: ['Removed from cart', 'कार्ट से हटाया'], continue_shopping: ['Continue shopping', 'खरीदारी जारी रखें'],
    // checkout
    demo_only: ['DEMO ONLY', 'केवल डेमो'], demo_checkout_banner: ['This is a client presentation demo. No real order will be placed and no payment will be taken.', 'यह क्लाइंट प्रेज़ेंटेशन डेमो है। कोई असली ऑर्डर नहीं होगा और कोई भुगतान नहीं लिया जाएगा।'],
    delivery_address: ['Delivery address', 'डिलीवरी पता'], full_name: ['Full name', 'पूरा नाम'], mobile: ['Mobile number', 'मोबाइल नंबर'], house: ['House / Flat no.', 'मकान / फ़्लैट नं.'],
    area: ['Area / Mohalla', 'क्षेत्र / मोहल्ला'], landmark: ['Landmark (optional)', 'लैंडमार्क (वैकल्पिक)'], city: ['City', 'शहर'], delivery_slot: ['Delivery slot', 'डिलीवरी समय'],
    today: ['Today', 'आज'], tomorrow: ['Tomorrow', 'कल'], express: ['Express · 30–45 min', 'एक्सप्रेस · 30–45 मिनट'], payment_method: ['Payment method', 'भुगतान का तरीका'],
    upi: ['UPI (GPay / PhonePe / Paytm)', 'UPI (GPay / PhonePe / Paytm)'], cod: ['Cash on Delivery', 'कैश ऑन डिलीवरी'], place_order: ['Place Demo Order', 'डेमो ऑर्डर करें'],
    order_summary: ['Order summary', 'ऑर्डर सारांश'], demo_order_created: ['Demo order created – no real order placed', 'डेमो ऑर्डर बना – कोई असली ऑर्डर नहीं हुआ'],
    fill_address: ['Please fill name, mobile, house and area', 'कृपया नाम, मोबाइल, मकान और क्षेत्र भरें'], upi_demo_note: ['DEMO: no UPI request will be sent.', 'डेमो: कोई UPI रिक्वेस्ट नहीं भेजी जाएगी।'],
    cod_note: ['Pay cash or UPI to the delivery partner at your door.', 'दरवाज़े पर डिलीवरी पार्टनर को नकद या UPI से भुगतान करें।'],
    // auth
    login_title: ['Welcome back', 'फिर से स्वागत है'], login_sub: ['Login to see your orders, lists and rewards.', 'अपने ऑर्डर, सूची और रिवॉर्ड देखने के लिए लॉगिन करें।'],
    password: ['Password', 'पासवर्ड'], confirm_password: ['Confirm password', 'पासवर्ड दोबारा'], email: ['Email (optional)', 'ईमेल (वैकल्पिक)'],
    auth_demo_note: ['DEMO ONLY: there is no real authentication. Only your display name is saved on this device – passwords are never stored.', 'केवल डेमो: असली लॉगिन नहीं है। इस डिवाइस पर केवल आपका नाम सेव होता है – पासवर्ड कभी सेव नहीं होता।'],
    no_account: ['New to Apna Bazaar?', 'अपना बाज़ार पर नए हैं?'], have_account: ['Already have an account?', 'पहले से खाता है?'], create_account: ['Create account', 'खाता बनाएँ'],
    register_title: ['Create your account', 'अपना खाता बनाएँ'], register_sub: ['Get 250 welcome reward points (demo).', '250 वेलकम रिवॉर्ड पॉइंट पाएँ (डेमो)।'], logged_in: ['Logged in (demo)', 'लॉगिन हो गया (डेमो)'],
    passwords_mismatch: ['Passwords do not match', 'पासवर्ड मेल नहीं खाते'], enter_name: ['Please enter your name', 'कृपया अपना नाम डालें'],
    // account
    my_account: ['My Account', 'मेरा खाता'], saved_address: ['Saved address', 'सेव पता'], no_address: ['No address saved yet – it is saved when you check out.', 'अभी कोई पता सेव नहीं – चेकआउट पर सेव होगा।'],
    language: ['Language', 'भाषा'], reset_demo: ['Reset demo data', 'डेमो डेटा रीसेट करें'], reset_done: ['Demo data cleared', 'डेमो डेटा साफ़ हो गया'], help: ['Help & Support', 'मदद और सहायता'],
    login_prompt: ['Login or create an account to personalise your experience.', 'अनुभव को अपना बनाने के लिए लॉगिन करें या खाता बनाएँ।'], points: ['points', 'पॉइंट'],
    // orders/tracking
    no_orders: ['No orders yet', 'अभी कोई ऑर्डर नहीं'], no_orders_s: ['Your demo orders will appear here.', 'आपके डेमो ऑर्डर यहाँ दिखेंगे।'], track: ['Track', 'ट्रैक करें'], reorder: ['Reorder', 'फिर से ऑर्डर करें'],
    order_id: ['Order ID', 'ऑर्डर आईडी'], placed_on: ['Placed on', 'ऑर्डर तारीख'], st_confirmed: ['Order confirmed', 'ऑर्डर कन्फ़र्म'], st_packed: ['Packed', 'पैक हो गया'],
    st_out: ['Out for delivery', 'डिलीवरी के लिए निकला'], st_delivered: ['Delivered', 'डिलीवर हो गया'], simulate_next: ['Simulate next step', 'अगला चरण दिखाएँ'],
    tracking_demo: ['DEMO tracking – status advances automatically every 20 seconds.', 'डेमो ट्रैकिंग – हर 20 सेकंड में स्थिति आगे बढ़ती है।'], rider: ['Delivery partner', 'डिलीवरी पार्टनर'],
    eta: ['Arriving in', 'पहुँचने में'], minutes: ['min', 'मिनट'], payment: ['Payment', 'भुगतान'], no_order_found: ['No order found', 'कोई ऑर्डर नहीं मिला'],
    // lists
    new_list_ph: ['List name, e.g. Monthly Ration', 'सूची का नाम, जैसे महीने का राशन'], add_item_ph: ['Add an item to this list…', 'इस सूची में आइटम जोड़ें…'],
    add_list_to_cart: ['Add whole list to cart', 'पूरी सूची कार्ट में डालें'], delete_list: ['Delete list', 'सूची हटाएँ'], list_empty: ['This list is empty – search above to add items.', 'यह सूची खाली है – ऊपर खोजकर आइटम जोड़ें।'],
    list_added: ['List added to cart', 'सूची कार्ट में डाल दी'], list_created: ['List created', 'सूची बन गई'], item_added_list: ['Added to list', 'सूची में जोड़ा'],
    // rewards
    your_points: ['Your points', 'आपके पॉइंट'], how_earn: ['How to earn', 'कैसे कमाएँ'], redeem: ['Redeem', 'भुनाएँ'], redeem_100: ['Redeem 100 points for a ₹10 coupon', '100 पॉइंट से ₹10 का कूपन पाएँ'],
    not_enough_points: ['Not enough points', 'पर्याप्त पॉइंट नहीं'], points_history: ['Points history', 'पॉइंट इतिहास'], tier: ['Tier', 'स्तर'],
    // coupons
    copy: ['Copy', 'कॉपी'], copied: ['Copied', 'कॉपी हो गया'], min_order: ['Min. order', 'न्यूनतम ऑर्डर'], use_now: ['Use now', 'अभी इस्तेमाल करें'],
    // contact
    contact_title: ['We are here to help', 'हम मदद के लिए हैं'], call_us: ['Call us', 'कॉल करें'], whatsapp: ['WhatsApp', 'व्हाट्सऐप'], store_hours: ['Store hours', 'दुकान का समय'],
    send_message: ['Send message', 'संदेश भेजें'], message: ['Message', 'संदेश'], message_sent: ['Message received (DEMO – not actually sent)', 'संदेश मिला (डेमो – असल में नहीं भेजा गया)'],
    visit_store: ['Visit our store', 'हमारी दुकान पर आएँ'], faq: ['Frequently asked questions', 'अक्सर पूछे जाने वाले सवाल'],
    // wishlist
    wishlist_empty: ['Your wishlist is empty', 'आपकी पसंदीदा सूची खाली है'], wishlist_empty_s: ['Tap the heart on any product to save it here.', 'किसी भी प्रोडक्ट पर दिल दबाकर यहाँ सेव करें।'], move_to_cart: ['Move to cart', 'कार्ट में डालें'],
    // footer
    footer_about: ['Apna Bazaar is Baran’s neighbourhood grocery store, now online. Monthly ration, daily needs and household essentials – delivered fast.', 'अपना बाज़ार – बारां की अपनी किराना दुकान, अब ऑनलाइन। महीने का राशन, रोज़ की ज़रूरतें और घरेलू सामान – जल्दी डिलीवरी।'],
    quick_links: ['Quick links', 'उपयोगी लिंक'], help_links: ['Help', 'मदद'], footer_demo: ['This website is a client presentation DEMO. No real orders, payments or accounts.', 'यह वेबसाइट क्लाइंट प्रेज़ेंटेशन डेमो है। कोई असली ऑर्डर, भुगतान या खाता नहीं।'],
    close: ['Close', 'बंद करें'], demo: ['DEMO', 'डेमो']
  };

  var KEY = 'ab_lang';
  function lang() { try { return localStorage.getItem(KEY) || 'en'; } catch (e) { return 'en'; } }
  function t(k) { var e = D[k]; if (!e) return k; return lang() === 'hi' ? e[1] : e[0]; }
  function apply(root) {
    var l = lang();
    document.documentElement.lang = l === 'hi' ? 'hi' : 'en';
    document.documentElement.classList.toggle('lang-hi', l === 'hi');
    (root || document).querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    (root || document).querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    (root || document).querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
  }
  function set(l) { try { localStorage.setItem(KEY, l); } catch (e) {} apply(); }
  window.I18N = { t: t, lang: lang, apply: apply, set: set, dict: D };
})();
