import { Heart, Target, Leaf, Users } from 'lucide-react';

export function OurStory() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center">
          <Heart className="w-10 h-10 text-amber-700 fill-amber-700" />
        </div>
        <h1 className="text-4xl mb-4 text-stone-800">Our Story</h1>
        <p className="text-xl text-stone-600">
          Making fashion dreams accessible to every Kenyan woman
        </p>
      </div>

      {/* Mission Section */}
      <section className="mb-12 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-8 border border-amber-100">
        <h2 className="text-2xl mb-4 text-center text-stone-800">Our Mission</h2>
        <p className="text-stone-700 text-lg text-center leading-relaxed">
          At Every Girl's Dream, we believe that every woman deserves to feel confident and beautiful in what she wears. 
          Our mission is to bridge the gap between high-end aesthetics and daily wearability, providing affordable, trendy, 
          and high-quality apparel to young women across Kenya.
        </p>
      </section>

      {/* Values */}
      <section className="mb-12">
        <h2 className="text-2xl mb-8 text-center text-stone-800">What We Stand For</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-lg p-6">
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-amber-700" />
            </div>
            <h3 className="text-lg mb-2 text-stone-800">Quality First</h3>
            <p className="text-stone-600">
              We carefully source and inspect every piece to ensure you receive only the best quality fabrics and craftsmanship.
            </p>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-6">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-orange-700" />
            </div>
            <h3 className="text-lg mb-2 text-stone-800">Inclusivity</h3>
            <p className="text-stone-600">
              Fashion is for everyone. We offer a wide range of sizes and styles to celebrate all body types and personal expressions.
            </p>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Leaf className="w-6 h-6 text-green-700" />
            </div>
            <h3 className="text-lg mb-2 text-stone-800">Sustainability</h3>
            <p className="text-stone-600">
              We're committed to reducing our environmental impact through responsible sourcing and packaging practices.
            </p>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-6">
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-amber-700" />
            </div>
            <h3 className="text-lg mb-2 text-stone-800">Customer Love</h3>
            <p className="text-stone-600">
              Your satisfaction is our priority. We offer hassle-free returns and dedicated customer support to make shopping easy.
            </p>
          </div>
        </div>
      </section>

      {/* The Journey */}
      <section className="mb-12">
        <h2 className="text-2xl mb-6 text-stone-800">Our Journey</h2>
        <div className="space-y-6">
          <div className="border-l-4 border-amber-600 pl-6">
            <h3 className="text-lg mb-2 text-stone-800">2024 - The Beginning</h3>
            <p className="text-stone-600">
              Every Girl's Dream was born from a simple observation: young Kenyan women wanted fashionable, 
              quality clothing that didn't break the bank. We started with a small collection and a big dream.
            </p>
          </div>

          <div className="border-l-4 border-amber-400 pl-6">
            <h3 className="text-lg mb-2 text-stone-800">2025 - Growing Together</h3>
            <p className="text-stone-600">
              Thanks to our amazing community, we expanded our collection and introduced our virtual try-on feature, 
              making online shopping even more accessible and confidence-building.
            </p>
          </div>

          <div className="border-l-4 border-amber-200 pl-6">
            <h3 className="text-lg mb-2 text-stone-800">2026 - The Future</h3>
            <p className="text-stone-600">
              We're continuing to innovate and expand, with plans to introduce more sustainable options and 
              reach even more women across East Africa.
            </p>
          </div>
        </div>
      </section>

      {/* Returns Policy */}
      <section className="bg-stone-50 rounded-lg p-8 border border-stone-200">
        <h2 className="text-2xl mb-4 text-stone-800">Our Promise to You</h2>
        <div className="space-y-4 text-stone-700">
          <div>
            <h3 className="font-medium mb-2 text-stone-800">30-Day Returns</h3>
            <p className="text-sm text-stone-600">
              Not completely satisfied? Return any item within 30 days for a full refund or exchange.
            </p>
          </div>

          <div>
            <h3 className="font-medium mb-2 text-stone-800">Free Delivery</h3>
            <p className="text-sm text-stone-600">
              Orders over KES 5,000 qualify for free delivery within Nairobi. We deliver country-wide!
            </p>
          </div>

          <div>
            <h3 className="font-medium mb-2 text-stone-800">Secure Payment</h3>
            <p className="text-sm text-stone-600">
              Pay safely with M-Pesa or card. We use industry-standard encryption to protect your information.
            </p>
          </div>

          <div>
            <h3 className="font-medium mb-2 text-stone-800">Customer Support</h3>
            <p className="text-sm text-stone-600">
              Our friendly team is here to help Monday-Saturday, 9AM-6PM EAT. Reach us via WhatsApp, email, or phone.
            </p>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <div className="mt-12 text-center">
        <p className="text-stone-600 mb-4">Have questions or feedback? We'd love to hear from you!</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-lg transition-colors shadow-lg">
            Contact Us
          </button>
          <button className="border border-stone-300 hover:border-stone-400 px-6 py-3 rounded-lg transition-colors text-stone-700">
            Follow on Instagram
          </button>
        </div>
      </div>
    </div>
  );
}