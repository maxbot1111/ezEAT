const fs = require('fs');

const items = [
  "Samosa", "Masala Dosa", "Fried Rice", "Chilli Paneer", "Chole Bhature",
  "Cold Coffee", "Masala Chai", "Hakka Noodles", "Kathi Roll", "Mango Lassi",
  "Vada Pav", "Indian Thali", "Momos", "Grilled Cheese Sandwich", "Pav Bhaji"
];

async function fetchIds() {
  const results = {};
  for (const item of items) {
    try {
      const query = encodeURIComponent(item);
      const res = await fetch(`https://unsplash.com/s/photos/${query}`);
      const text = await res.text();
      const match = text.match(/https:\/\/images\.unsplash\.com\/photo-([a-zA-Z0-9-]+)\?/);
      if (match && match[1]) {
        results[item] = `https://images.unsplash.com/photo-${match[1]}?auto=format&fit=crop&q=80&w=600&h=400`;
      } else {
        results[item] = "Not found";
      }
    } catch (e) {
      results[item] = "Error";
    }
  }
  fs.writeFileSync('unsplash_results.json', JSON.stringify(results, null, 2));
  console.log("Done");
}

fetchIds();
