import { Link } from "wouter";

export default function Help() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/"><a className="text-2xl font-bold text-slate-900">KeyZone</a></Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-8">Help & Support</h1>

        <div className="bg-white rounded-lg p-8 border border-slate-200 space-y-6">
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Getting Started</h2>
            <p className="text-slate-600 mb-4">Welcome to KeyZone! Here's how to get started with your first purchase.</p>
            <ol className="list-decimal list-inside space-y-2 text-slate-600">
              <li>Browse our product catalog</li>
              <li>Add items to your cart</li>
              <li>Proceed to checkout</li>
              <li>Complete payment</li>
              <li>Receive instant activation</li>
            </ol>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Troubleshooting</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 mb-2">Payment Failed</h3>
                <p className="text-slate-600">Please check your payment details and try again. If the issue persists, contact our support team.</p>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-2">Account Issues</h3>
                <p className="text-slate-600">If you're having trouble accessing your account, please reset your password or contact support.</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Contact Us</h2>
            <p className="text-slate-600">Email: support@keyzone.mn</p>
            <p className="text-slate-600">We're here to help 24/7!</p>
          </section>
        </div>
      </div>
    </div>
  );
}
