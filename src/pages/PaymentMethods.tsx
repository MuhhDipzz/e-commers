import { useState } from 'react';
import { ArrowLeft, Plus, CreditCard, Trash2, Star, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePaymentMethods, useCreatePaymentMethod, useDeletePaymentMethod, useSetDefaultPaymentMethod } from '@/hooks/usePaymentMethods';

const cardBrands = ['Visa', 'Mastercard', 'American Express', 'Discover'];

const PaymentMethodForm = ({ 
  onSubmit, 
  onCancel,
  isLoading 
}: { 
  onSubmit: (data: { last_four: string; brand: string; exp_month: number; exp_year: number; is_default: boolean }) => void;
  onCancel: () => void;
  isLoading: boolean;
}) => {
  const [formData, setFormData] = useState({
    card_number: '',
    brand: 'Visa',
    exp_month: 1,
    exp_year: new Date().getFullYear() + 1,
    is_default: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Only store last 4 digits - never store full card number
    const last_four = formData.card_number.slice(-4);
    onSubmit({
      last_four,
      brand: formData.brand,
      exp_month: formData.exp_month,
      exp_year: formData.exp_year,
      is_default: formData.is_default,
    });
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-muted-foreground mb-2">Card Number</label>
        <Input
          value={formData.card_number}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, '').slice(0, 16);
            setFormData({ ...formData, card_number: value });
          }}
          placeholder="1234 5678 9012 3456"
          required
          minLength={16}
          maxLength={16}
        />
        <p className="text-xs text-muted-foreground mt-1">Only the last 4 digits will be stored</p>
      </div>
      <div>
        <label className="block text-sm text-muted-foreground mb-2">Card Type</label>
        <Select value={formData.brand} onValueChange={(value) => setFormData({ ...formData, brand: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {cardBrands.map((brand) => (
              <SelectItem key={brand} value={brand}>{brand}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Expiry Month</label>
          <Select 
            value={formData.exp_month.toString()} 
            onValueChange={(value) => setFormData({ ...formData, exp_month: parseInt(value) })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((month) => (
                <SelectItem key={month} value={month.toString()}>
                  {month.toString().padStart(2, '0')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Expiry Year</label>
          <Select 
            value={formData.exp_year.toString()} 
            onValueChange={(value) => setFormData({ ...formData, exp_year: parseInt(value) })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={formData.is_default}
          onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
          className="rounded"
        />
        <span className="text-sm text-foreground">Set as default payment method</span>
      </label>
      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="flex-1 bg-foreground text-background hover:opacity-90">
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add Card'}
        </Button>
      </div>
    </form>
  );
};

const PaymentMethods = () => {
  const { data: paymentMethods, isLoading } = usePaymentMethods();
  const createPaymentMethod = useCreatePaymentMethod();
  const deletePaymentMethod = useDeletePaymentMethod();
  const setDefault = useSetDefaultPaymentMethod();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreate = async (data: { last_four: string; brand: string; exp_month: number; exp_year: number; is_default: boolean }) => {
    await createPaymentMethod.mutateAsync(data);
    setIsDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this payment method?')) {
      await deletePaymentMethod.mutateAsync(id);
    }
  };

  const handleSetDefault = async (id: string) => {
    await setDefault.mutateAsync(id);
  };

  const getBrandIcon = (brand: string) => {
    // Return simple text representation for now
    return brand.charAt(0);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 bg-background">
      <div className="container mx-auto px-6 max-w-2xl">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/profile">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-semibold text-foreground">Payment Methods</h1>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full mb-6 h-12 gap-2 bg-foreground text-background hover:opacity-90">
              <Plus className="w-4 h-4" />
              Add Payment Method
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-border">
            <DialogHeader>
              <DialogTitle>Add Payment Method</DialogTitle>
            </DialogHeader>
            <PaymentMethodForm
              onSubmit={handleCreate}
              onCancel={() => setIsDialogOpen(false)}
              isLoading={createPaymentMethod.isPending}
            />
          </DialogContent>
        </Dialog>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : paymentMethods?.length === 0 ? (
          <div className="text-center py-12 glass-card rounded-xl">
            <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No payment methods saved yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {paymentMethods?.map((method) => (
              <div key={method.id} className="p-4 glass-card rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-8 glass rounded flex items-center justify-center text-sm font-bold text-foreground">
                      {getBrandIcon(method.brand)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{method.brand}</span>
                        {method.is_default && (
                          <span className="px-2 py-0.5 text-xs bg-foreground/10 text-foreground rounded-full">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        •••• {method.last_four} · Expires {method.exp_month.toString().padStart(2, '0')}/{method.exp_year}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {!method.is_default && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleSetDefault(method.id)}
                        className="w-8 h-8 text-muted-foreground hover:text-foreground"
                        title="Set as default"
                      >
                        <Star className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(method.id)}
                      className="w-8 h-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentMethods;
