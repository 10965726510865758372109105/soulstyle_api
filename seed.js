const bcrypt = require('bcryptjs');
const { User, Product } = require('./models');
const types = { Men: ['Runner', 'Oxford', 'Loafer', 'Trainer', 'Boot', 'Derby'], Women: ['Heel', 'Ballet Flat', 'Wedge', 'Sandal', 'Sneaker', 'Mule'],
  Casual: ['Slip-on', 'Canvas', 'Flip-flop', 'Moccasin', 'Espadrille', 'Clog'], Kids: ['School Shoe', 'Light-up Sneaker', 'Sandal', 'Velcro Trainer', 'Boot'] };
const brands = ['Stride', 'Urbano', 'Nimbus', 'Kicks&Co', 'Walkwell'];
const tones = ['Black', 'Tan', 'Navy', 'White', 'Olive', 'Maroon', 'Grey'];
async function seed() {
  if (!(await User.findOne({ role: 'admin' })))
    await User.create({ name: 'Admin', email: 'admin@solestyle.com', password: await bcrypt.hash('admin123', 10), mobile: '9999999999', address: 'Erode, Tamil Nadu', role: 'admin' });
  if (await Product.countDocuments()) return;
  const list = []; let i = 0;
  while (list.length < 50) for (const c of Object.keys(types)) {
    if (list.length >= 50) break;
    const t = types[c][i % types[c].length], price = 499 + ((i * 337) % 4500);
    list.push({ name: `${tones[(i + list.length) % 7]} ${t}`, brand: brands[i % 5], category: c, price, mrp: Math.round(price * 1.3),
      image: `https://picsum.photos/seed/shoe${list.length}/400/300`, stock: 5 + (i * 7) % 40, rating: +(3.5 + ((i * 3) % 15) / 10).toFixed(1),
      description: `Comfortable ${t.toLowerCase()} from ${brands[i % 5]}, made for all-day wear.` });
    i++;
  }
  await Product.insertMany(list); console.log('Seeded 50 products + admin user');
}
module.exports = seed;
