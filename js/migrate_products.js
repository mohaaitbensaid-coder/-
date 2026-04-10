const productsToMigrate = [
    {
        name: "Samsung Galaxy S23 Ultra - 256GB",
        price: 10500,
        brand: "samsung",
        category: "smartphone",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=400" }],
        stock: 50,
        description: "أحدث هاتف من سامسونج بأفضل كاميرا وأداء جبار."
    },
    {
        name: "iPhone 14 Pro Max - 256GB",
        price: 12000,
        brand: "apple",
        category: "smartphone",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&q=80&w=400" }],
        stock: 30,
        description: "تجربة آبل الكاملة مع أقوى شاشة وأطول عمر بطارية."
    },
    {
        name: "Xiaomi 13 Pro 5G - 256GB",
        price: 8500,
        brand: "xiaomi",
        category: "smartphone",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1598327105666-5b89351cb315?auto=format&fit=crop&q=80&w=400" }],
        stock: 20,
        description: "أداء متميز وكاميرا احترافية من نوع Leica."
    },
    {
        name: "Oppo Reno 10 5G - 256GB",
        price: 4500,
        brand: "oppo",
        category: "smartphone",
        media_urls: [{ type: 'image', url: "https://media.croma.com/image/upload/v1720760459/Croma%20Assets/Communication/Mobiles/Images/308182_0_g6t1s5.png" }],
        stock: 15,
        description: "خبير البورتريه بتصميم أنيق وسرعة شحن فائقة."
    },
    {
        name: "Apple Watch Series 8",
        price: 4200,
        brand: "apple",
        category: "smartwatch",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&q=80&w=400" }],
        stock: 12,
        description: "شريكك المثالي للصحة واللياقة البدنية."
    },
    {
        name: "Samsung Galaxy Watch 5",
        price: 3100,
        brand: "samsung",
        category: "smartwatch",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80&w=400" }],
        stock: 10,
        description: "ساعة ذكية متطورة تتبع نومك ونشاطك بدقة."
    },
    {
        name: "Apple AirPods Pro 2",
        price: 2600,
        brand: "apple",
        category: "headphone",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&q=80&w=400" }],
        stock: 40,
        description: "أفضل تجربة عزل ضوضاء وصوت غامر من آبل."
    },
    {
        name: "Samsung Galaxy Buds 2 Pro",
        price: 1600,
        brand: "samsung",
        category: "headphone",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=400" }],
        stock: 25,
        description: "صوت نقي ومريح للغاية طوال اليوم."
    },
    {
        name: "Apple MagSafe Charger",
        price: 600,
        brand: "apple",
        category: "accessory",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1588620353536-4148419ee810?auto=format&fit=crop&q=80&w=400" }],
        stock: 100,
        description: "شحن لاسلكي سريع وآمن لأجهزة آيفون."
    },
    {
        name: "Samsung S23 Silicon Case",
        price: 250,
        brand: "samsung",
        category: "accessory",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&q=80&w=400" }],
        stock: 80,
        description: "غطاء سيليكون ناعم وواقي لهاتفك المفضل."
    },
    {
        name: "Xiaomi Smart Band 7 Pro",
        price: 850,
        brand: "xiaomi",
        category: "smartwatch",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1544117519-31a4b719223d?auto=format&fit=crop&q=80&w=400" }],
        stock: 35,
        description: "شاشة AMOLED كبيرة ونظام GPS مدمج."
    },
    {
        name: "Xiaomi Power Bank 20000mAh",
        price: 350,
        brand: "xiaomi",
        category: "accessory",
        media_urls: [{ type: 'image', url: "https://images.unsplash.com/photo-1583223659281-224855ad34e2?auto=format&fit=crop&q=80&w=400" }],
        stock: 60,
        description: "طاقة كافية لشحن أجهزتك عدة مرات في الرحلات."
    }
];

async function migrate() {
    if (!window.supabaseClient) {
        console.error("Supabase client not found!");
        return;
    }

    console.log("Starting migration...");
    const { data, error } = await window.supabaseClient
        .from('products')
        .insert(productsToMigrate);

    if (error) {
        console.error("Migration failed:", error);
    } else {
        console.log("Migration successful!", data);
        alert("Success! 12 products migrated to Supabase.");
    }
}

migrate();
