import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Loader2, ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Cart() {
  const { isAuthenticated } = useAuth();
  const { data: cartItems, isLoading } = trpc.cart.list.useQuery(undefined, { enabled: isAuthenticated });
  const removeItem = trpc.cart.remove.useMutation();
  const updateQuantity = trpc.cart.updateQuantity.useMutation();

  const total = cartItems?.reduce((sum, item) => sum + (item.product?.priceMnt || 0) * item.quantity, 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/"><a className="text-2xl font-bold text-slate-900">KeyZone</a></Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-8">Shopping Cart</h1>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin w-8 h-8 text-indigo-600" />
          </div>
        ) : !cartItems || cartItems.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 text-lg mb-6">Your cart is empty</p>
            <Link href="/products"><a><Button>Continue Shopping</Button></a></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white rounded-lg p-6 flex items-center gap-6 border border-slate-200">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-900">{item.product?.name}</h3>
                    <p className="text-slate-600">{(item.product?.priceMnt || 0) / 100} ₮</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => updateQuantity.mutate({ cartItemId: item.id, quantity: Math.max(1, item.quantity - 1) })}>
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button size="sm" variant="outline" onClick={() => updateQuantity.mutate({ cartItemId: item.id, quantity: item.quantity + 1 })}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <Button size="sm" variant="destructive" onClick={() => removeItem.mutate({ cartItemId: item.id })}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-lg p-6 border border-slate-200 h-fit">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-6 pb-6 border-b border-slate-200">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{(total / 100).toLocaleString()} ₮</span>
                </div>
              </div>
              <div className="flex justify-between text-xl font-bold text-slate-900 mb-6">
                <span>Total</span>
                <span className="text-indigo-600">{(total / 100).toLocaleString()} ₮</span>
              </div>
              <Link href="/checkout"><a><Button className="w-full bg-indigo-600 hover:bg-indigo-700 py-6">Proceed to Checkout</Button></a></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
