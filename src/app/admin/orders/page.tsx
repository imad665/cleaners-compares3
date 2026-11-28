// app/seller/dashboard/orders/page.tsx
'use client'

import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Package, Clock, CheckCircle, AlertCircle, MessageCircle, TrendingUp, DollarSign, ShoppingCart, XCircle, Truck, ShieldCheck, ExternalLink } from 'lucide-react';
import { cancelOrderItem, shipOrderItem } from '@/actions/orderAction';
import DashboardCard from '@/components/adminDashboard/shared/Card';
import { captureSellerPayment } from '@/actions/checkoutAction';
import Link from 'next/link';
import { upsertOrderInquiryAction } from '@/actions/send-message-seller-action';
import { useHomeContext } from '@/providers/homePageProvider';

type OrderItem = {
  id: string;
  quantity: number;
  unitPrice: number;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  product: {
    id: string;
    title: string;
    imagesUrl: string[];
    seller?: {
      id: string;
      name: string,
      email: string,
      image: string,
      sellerProfile: {
        phoneNumber: string,
        city: string,
        country: string,
      }
    }
  };
  sellerId: string;
  order: {
    id: string;
    createdAt: Date;
    user: {
      name: string;
      email: string;
    };
    commisionRate: number;
    shippingAddress: string;
    shippingCity: string;
    shippingCountry: string;
    shippingPhone: string;
    shippingPostalCode: string;
  };
};


import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";


import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  PhoneCall,
  Store,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { log } from 'util';
import { CustomerDetailsDialog } from './customer-details-dialog';

interface Seller {
  id: string;
  name: string;
  email: string;
  image: string;
  sellerProfile: {
    phoneNumber: string;
    city: string;
    country: string;
  };
}

interface SellerInfoDialogProps {
  seller?: Seller;
}

export function SellerInfoDialog({ seller }: SellerInfoDialogProps) {
  if (!seller) return null;
  const [loadingConnect, setLoadingConnect] = useState(false);
  //console.log(seller, 'smmmsmmmmckckdkcmdkcmv');
  async function handleConnect() {
    if (!seller?.email || loadingConnect) return;

    setLoadingConnect(true);

    try {
      // Store admin session information before impersonation
      localStorage.setItem("adminEmail", "admin@cleancompare.com");
      localStorage.setItem("isImpersonating", "true");
      localStorage.setItem('impersonatedSellerId', seller.email); // Using email as identifier
      localStorage.setItem('impersonatedSellerName', seller.name);
      localStorage.setItem('backPath', "/admin/orders")

      const res = await fetch("/api/admin/impersonate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: seller.email,
        }),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || "Failed to connect to seller account.");
      }

      // Redirect to the seller dashboard
      window.location.href = "/admin/orders";
    } catch (error) {
      // Clean up impersonation data if the request fails
      localStorage.removeItem("isImpersonating");
      localStorage.removeItem("impersonatedSellerId");
      localStorage.removeItem("adminEmail");
      localStorage.removeItem("impersonatedSellerName");
      localStorage.removeItem("localStorage");
      console.error("Seller impersonation error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

      setLoadingConnect(false);
    }
  }

  const phoneNumber = seller.sellerProfile?.phoneNumber;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Store className="h-4 w-4 mr-2" />
          Show Seller Info
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserRound className="h-5 w-5" />
            Seller Information
          </DialogTitle>
          <DialogDescription>
            View seller details and contact them directly.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Seller Profile */}
          <div className="flex flex-col items-center text-center rounded-xl border bg-muted/30 p-5">
            <Avatar className="h-20 w-20 mb-3">
              <AvatarImage
                src={seller.image || undefined}
                alt={seller.name || "Seller"}
                onError={(e) => {
                  e.currentTarget.src = "";
                }}
              />

              <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
                {seller.name?.trim()?.charAt(0)?.toUpperCase() || "S"}
              </AvatarFallback>
            </Avatar>

            <h3 className="text-lg font-semibold">{seller.name}</h3>

            <Badge variant="secondary" className="mt-2">
              Seller
            </Badge>
          </div>

          {/* Seller Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                <Mail className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Email Address</p>
                <p className="text-sm font-medium break-all">
                  {seller.email || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                <Phone className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Phone Number</p>
                <p className="text-sm font-medium">
                  {phoneNumber || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="text-sm font-medium">
                  {[seller.sellerProfile?.city, seller.sellerProfile?.country]
                    .filter(Boolean)
                    .join(", ") || "Not provided"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3 dark:border-blue-900/50 dark:bg-blue-950/20">
            <div className="flex items-start gap-2 mb-3">
              <ShieldCheck className="h-4 w-4 mt-0.5 text-blue-600 dark:text-blue-400" />

              <div>
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-300">
                  Administrator Access
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-400">
                  Access this seller's account to troubleshoot issues or provide support.
                </p>
              </div>
            </div>

            <Button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleConnect}
              disabled={loadingConnect}
            >
              {loadingConnect ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Connecting to Seller...
                </>
              ) : (
                <>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Connect to Seller Account
                </>
              )}
            </Button>
          </div>
          {/* Contact Actions */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {/* Call */}
            {phoneNumber && <Button
              className="w-full cursor-pointer"
              size="sm"
              disabled={!phoneNumber}
              asChild
            >
              <a href={phoneNumber ? `tel:${phoneNumber}` : undefined}>
                <PhoneCall className="h-4 w-4 mr-1" />
                Call
              </a>
            </Button>}

            {/* SMS */}
            {phoneNumber && <Button
              variant="outline"
              className="w-full cursor-pointer"
              size="sm"
              disabled={!phoneNumber}
              asChild
            >
              <a href={phoneNumber ? `sms:${phoneNumber}` : undefined}>
                <MessageCircle className="h-4 w-4 mr-1" />
                Message
              </a>
            </Button>}

            {/* Email */}
            <Button
              variant="outline"
              className="w-full cursor-pointer"
              size="sm"
              disabled={!seller.email}
              asChild
            >
              <a
                href={
                  seller.email
                    ? `mailto:${seller.email}?subject=${encodeURIComponent("Order Inquiry")}`
                    : undefined
                }
              >
                <Mail className="h-4 w-4 mr-1" />
                Email
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


export default function SellerOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [groupedOrders, setGroupedOrders] = useState<Record<string, OrderItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [sellerId, setSellerId] = useState<string>("")
  const [loadingButton, setLoadingButton] = useState(false);
  const { user: userBrowser } = useHomeContext()
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch(userBrowser.role === 'ADMIN' ? "/api/admin/allOrders" : '/api/seller/orders');
        const data = await response.json();
        setOrders(data.orders);
        setSellerId(data.sellerId);

        console.log(data, 'slclclclcmmmvvvf')

        // Group orders by order.id
        const grouped = data.orders.reduce((acc: Record<string, OrderItem[]>, orderItem: OrderItem) => {
          const orderId = orderItem.order.id;
          if (!acc[orderId]) {
            acc[orderId] = [];
          }
          acc[orderId].push(orderItem);
          return acc;
        }, {});
        //console.log(grouped,'................')
        setGroupedOrders(grouped);
      } catch (error) {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Calculate dashboard statistics


  const totalOrderItems = orders.length;
  const uniqueOrdersCount = Object.keys(groupedOrders).length;
  const pendingOrders = orders.filter(order => order.status === 'PENDING').length;
  const shippedOrders = orders.filter(order => order.status === 'SHIPPED').length;
  const deliveredOrders = orders.filter(order => order.status === 'DELIVERED').length;

  const totalRevenue = orders
    .filter(order => order.status === 'DELIVERED')
    .reduce((sum, order) => {
      const totalPrice = order.unitPrice * order.quantity;
      const commission = totalPrice * (order.order.commisionRate / 100);
      const sellerEarnings = totalPrice - commission;
      return sum + sellerEarnings;
    }, 0);

  const handleCancelOrder = async (orderId: string, orderItems: any[]) => {
    setProcessing(orderId);
    try {
      const result = await cancelOrderItem(orderItems[0].id); // You'll need to implement this API endpoint
      if (result.success) {
        // Update all items in this order
        setOrders(orders.map(item =>
          item.order.id === orderId ? { ...item, status: 'CANCELLED' } : item
        ));

        // Update the grouped orders state
        setGroupedOrders(prev => {
          const updated = { ...prev };
          if (updated[orderId]) {
            updated[orderId] = updated[orderId].map(item => ({
              ...item,
              status: 'CANCELLED'
            }));
          }
          return updated;
        });

        toast.success('Order cancelled successfully');
      } else {
        toast.error(result.error || 'Failed to cancel order');
      }
    } catch (error) {
      toast.error('An error occurred while cancelling the order');
    } finally {
      setProcessing(null);
    }
  };

  const handleShipOrder = async (orderId: string, orderItems: any[]) => {
    setProcessing(orderId);
    try {
      //console.log(orderItems,';................vvvvvv');

      const result = await shipOrderItem(orderItems[0].id); // You'll need to implement this API endpoint
      if (result?.success) {
        // Update all items in this order
        setOrders(orders.map(item =>
          item.order.id === orderId ? { ...item, status: 'SHIPPED' } : item
        ));
        const sellerId = result.sellerId;

        // Update the grouped orders state
        setGroupedOrders(prev => {
          const updated = { ...prev };
          if (updated[orderId]) {
            updated[orderId] = updated[orderId].map(item => ({
              ...item,
              status: 'SHIPPED'
            }));
          }
          return updated;
        });
        toast.success('Order marked as shipped');
        const s = await captureSellerPayment(orderId, sellerId)
        if (!s.success) toast.error(s.error)
        else toast.success('Payment captured successfully!');

      } else {
        toast.error(result.error || 'Failed to ship order');
      }
    } catch (error) {
      //console.log(error, 'ooooooooooooooooo')
      toast.error('An error occurred while shipping the order');
    } finally {
      setProcessing(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="secondary">Pending</Badge>;
      case 'PROCESSING':
        return <Badge variant="default">Processing</Badge>;
      case 'SHIPPED':
        return <Badge variant="outline">Shipped</Badge>;
      case 'DELIVERED':
        return <Badge className="bg-green-500">{'Dispatched'}</Badge>;
      case 'CANCELLED':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 space-y-6">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 bg-gray-200 rounded w-64 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-96 animate-pulse"></div>
          </div>
          <div className="h-10 bg-gray-200 rounded w-40 animate-pulse"></div>
        </div>

        {/* Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-20 mb-3"></div>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </div>
          ))}
        </div>

        {/* Table Skeleton */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gray-50 border-b">
            <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  const handleMessagesClick = () => {
    router.push('/admin/myMessages/seller');
  };
  const handleContactCustomerClick = async (productsIds: string[], customerId: string) => {

    //console.log(productsIds, customerId, sellerId, 'skckccmcmmdkckcmcmv');
    const inquieryId = await upsertOrderInquiryAction(sellerId, customerId, productsIds);
    setLoadingButton(true);
    router.push(`/messages/${inquieryId}`)
    //console.log(inquieryId, 'skckccmcmmdkckcmcmv');

    //router.push(`/admin/myMessages/seller?orderId=${orderId}&customerId=${customerId}`);

  }
  const isAdmin = userBrowser?.role === 'ADMIN';
  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* ... keep all your existing header and dashboard card code ... */}

      {/* Orders Table */}
      <Card className="shadow-lg">
        <CardHeader className="bg-gray-50 border-b">
          <div className="flex justify-between items-center">
            <CardTitle className="text-xl">Recent Orders</CardTitle>
            <div className='flex gap-2'>
              <Badge variant="outline" className="text-sm">
                {uniqueOrdersCount} Orders {/* ({totalOrderItems} Items) */}
              </Badge>
              {/* <Button
                onClick={handleMessagesClick}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <MessageCircle size={20} />
                Messages
              </Button> */}
            </div>

          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                {/* <TableHead>Shipping</TableHead> */}
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.keys(groupedOrders).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-16">
                    {/* ... keep your empty state ... */}
                  </TableCell>
                </TableRow>
              ) : (
                Object.entries(groupedOrders).map(([orderId, orderItems]) => {
                  const firstItem = orderItems[0];

                  const allSameStatus = orderItems.some(item => item.status === firstItem.status);
                  const canCancel = orderItems.some(item =>
                    item.status === 'PENDING' || item.status === 'PROCESSING'
                  );
                  const canShip = orderItems.some(item =>
                    item.status === 'PENDING' || item.status === 'PROCESSING'
                  );
                  const isCancel = orderItems.some(item => item.status === 'CANCELLED') || firstItem.status === 'DELIVERED'
                  const isCustomerPayed = orderItems?.[0].order.status === "PAID";
                  //console.log(orderItems, 'dkdkdkdkmcmcm');

                  return (
                    <TableRow key={orderId}>
                      <TableCell className="font-medium">
                        #{orderId.slice(0, 8)}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-2">
                          {orderItems.map(item => (
                            <div key={item.id} className="flex items-center gap-2">
                              {item.product.imagesUrl[0] && (
                                <img
                                  src={item.product.imagesUrl[0]}
                                  alt={item.product.title}
                                  className="w-10 h-10 object-cover rounded"
                                />
                              )}
                              <div  >
                                <p className="truncate min-w-0 max-w-60" title={item.product.title}>
                                  {item.product.title}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {item.quantity} × £{(item.unitPrice / item.quantity).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{firstItem.order.user.name}</p>
                          <p className="text-sm text-gray-500">{firstItem.order.user.email}</p>
                          <CustomerDetailsDialog order={firstItem.order} />
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(firstItem.order.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        £{orderItems.reduce((sum, item) => sum + (item.unitPrice), 0).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        {allSameStatus ? (
                          getStatusBadge(firstItem.status)
                        ) : (
                          <div className="relative group">
                            <Badge disabled variant="outline" className="  ">
                              Mixed
                            </Badge>
                            {/* <div className="absolute z-10 hidden group-hover:block bg-white shadow-lg rounded-md p-3 border border-gray-200 min-w-[200px]">
                              <div className="space-y-2">
                                {orderItems.map(item => (
                                  <div key={item.id} className="flex items-center gap-2">
                                    {getStatusBadge(item.status)}
                                    <span className="text-sm">{item.product.title}</span>
                                  </div>
                                ))}
                              </div>
                            </div> */}
                          </div>
                        )}
                      </TableCell>
                      {/* <TableCell className='max-w-[40px] text-ellipsis overflow-hidden'>
                        <p>{firstItem.order.shippingCity}</p>
                        <p className="text-sm text-gray-500    ">
                          {firstItem.order.shippingAddress}...
                        </p>
                      </TableCell> */}
                      <TableCell>
                        <div className="flex gap-2">
                          {isAdmin && <SellerInfoDialog seller={firstItem.product.seller} />}
                          {!isCancel && canShip && (
                            <>
                              {isCustomerPayed ?
                                <div className='flex items-center gap-3'>
                                  {!isAdmin && <Button
                                    size="sm"
                                    onClick={() => handleShipOrder(orderId, orderItems)}
                                    disabled={processing === orderId}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                  >
                                    {processing === orderId ? (
                                      <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Shipping...
                                      </>
                                    ) : (
                                      <>
                                        <Truck className="h-4 w-4 mr-2" />
                                        Dispatch Order
                                      </>
                                    )}

                                  </Button>}
                                  {!isAdmin && <Button
                                    onClick={() =>
                                      handleContactCustomerClick(
                                        orderItems.map(o => o.productId),
                                        firstItem.order.user.id
                                      )
                                    }
                                    disabled={loadingButton}
                                  >
                                    {loadingButton ? (
                                      <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Redirecting...
                                      </>
                                    ) : (
                                      "Contact Customer"
                                    )}
                                  </Button>}
                                </div>
                                :
                                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-900/50 dark:bg-amber-950/30">
                                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />

                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                                      Payment not completed
                                    </p>
                                    <p className="text-xs text-amber-700 dark:text-amber-400">
                                      Waiting for customer payment. <br />
                                      This order cannot be dispatched yet.
                                      <br />
                                      {/* <Button onClick={() => handleContactCustomerClick(orderId, firstItem.order.user.id)}>Contact Customer</Button> */}
                                    </p>
                                  </div>
                                </div>
                              }
                            </>

                          )}


                          {/*  {canCancel && !isCancel && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelOrder(orderId, orderItems)}
                              disabled={processing === orderId}
                              className="text-red-600 hover:text-red-700 border-red-300 hover:bg-red-50"
                            >
                              {processing === orderId ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Cancel Order
                                </>
                              )}
                            </Button>
                          )} */}

                          {!canShip && !canCancel && (
                            <div className='flex items-center gap-2'>
                              <Button variant="outline" size="sm" disabled>
                                {firstItem.status.toLowerCase() === 'delivered' ? "Dispatched" : firstItem.status.toLowerCase()}
                              </Button>
                              {!isAdmin && <Button
                                onClick={() =>
                                  handleContactCustomerClick(
                                    orderItems.map(o => o.productId),
                                    firstItem.order.user.id
                                  )
                                }
                                disabled={loadingButton}
                              >
                                {loadingButton ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Redirecting...
                                  </>
                                ) : (
                                  "Contact Customer"
                                )}
                              </Button>}

                            </div>

                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <div className='w-full h-32'></div>
    </div>
  );
}