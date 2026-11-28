"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import {
    Card,
    CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import {
    User,
    Mail,
    Phone,
    MapPin,
    Globe,
    Calendar,
    Hash,
    Percent,
    Package,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type Order = {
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

interface CustomerDetailsDialogProps {
    order: Order;
    children?: React.ReactNode;
}

export function CustomerDetailsDialog({
    order,
    children,
}: CustomerDetailsDialogProps) {
    const InfoItem = ({
        icon: Icon,
        label,
        value,
    }: {
        icon: React.ElementType;
        label: string;
        value: string | number;
    }) => (
        <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Icon className="h-4 w-4 text-muted-foreground" />
            </div>

            <div className="min-w-0 space-y-1">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="break-words text-sm font-medium">{value || "—"}</p>
            </div>
        </div>
    );

    return (
        <Dialog>
            <DialogTrigger asChild>
                {children ?? (
                    <Button variant="outline" size="sm">
                        View customer
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[550px]">
                <DialogHeader>
                    <div className="mb-2 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                            <User className="h-5 w-5 text-primary" />
                        </div>

                        <div>
                            <DialogTitle>Customer details</DialogTitle>
                            <DialogDescription>
                                Customer and shipping information
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-5">
                    {/* Customer Information */}
                    <section className="space-y-3">
                        <h3 className="text-sm font-semibold">Personal information</h3>

                        <Card>
                            <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                                <InfoItem
                                    icon={User}
                                    label="Full name"
                                    value={order.user.name}
                                />

                                <InfoItem
                                    icon={Mail}
                                    label="Email address"
                                    value={order.user.email}
                                />

                                <InfoItem
                                    icon={Phone}
                                    label="Phone number"
                                    value={order.shippingPhone}
                                />
                            </CardContent>
                        </Card>
                    </section>
                    {/* Contact Actions */}
                    <div className="grid grid-cols-2 gap-3">
                        <Button asChild className="gap-2">
                            <a href={`tel:${order.shippingPhone}`}>
                                <Phone className="h-4 w-4" />
                                Call customer
                            </a>
                        </Button>

                        <Button asChild variant="outline" className="gap-2">
                            <a href={`mailto:${order.user.email}`}>
                                <Mail className="h-4 w-4" />
                                Send email
                            </a>
                        </Button>
                    </div>

                    <Separator />

                    {/* Shipping Information */}
                    <section className="space-y-3">
                        <h3 className="flex items-center gap-2 text-sm font-semibold">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            Shipping information
                        </h3>

                        <Card>
                            <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <InfoItem
                                        icon={MapPin}
                                        label="Street address"
                                        value={order.shippingAddress}
                                    />
                                </div>

                                <InfoItem
                                    icon={MapPin}
                                    label="City"
                                    value={order.shippingCity}
                                />

                                <InfoItem
                                    icon={Globe}
                                    label="Country"
                                    value={order.shippingCountry}
                                />

                                <InfoItem
                                    icon={Package}
                                    label="Postal code"
                                    value={order.shippingPostalCode}
                                />
                            </CardContent>
                        </Card>
                    </section>

                    <Separator />

                    {/* Order Information */}
                    <section className="space-y-3">
                        <h3 className="flex items-center gap-2 text-sm font-semibold">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            Order information
                        </h3>

                        <Card>
                            <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                                <InfoItem
                                    icon={Hash}
                                    label="Order ID"
                                    value={order.id}
                                />

                                <InfoItem
                                    icon={Calendar}
                                    label="Order date"
                                    value={new Date(order.createdAt).toLocaleDateString(
                                        undefined,
                                        {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        }
                                    )}
                                />

                                {/* <div className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                        <Percent className="h-4 w-4 text-muted-foreground" />
                                    </div>

                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground">
                                            Commission rate
                                        </p>

                                        <Badge variant="secondary">
                                            {order.commisionRate}%
                                        </Badge>
                                    </div>
                                </div> */}
                            </CardContent>
                        </Card>
                    </section>
                </div>
            </DialogContent>
        </Dialog>
    );
}