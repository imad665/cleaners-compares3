import { AddNewItemForm } from "@/components/forms/addNewItemForm";
import { AddNewProductForm } from "@/components/forms/addNewProductForm";
import { getCategories } from "@/lib/functions";
import { prisma } from "@/lib/prisma";
export const revalidate = 18000; // ISR every 5 hours
export default async function Page({ searchParams }: { searchParams: Promise<{ subCat: string }> }) {
    const { subCat } = await searchParams;
    console.log(subCat, 'dvkvkmmvfmfkvkkkvkfkfkkfkmb');

    const categories = await getCategories();
    const subMap = subCat === "sell_business"
        ? "Businesses for Sale"
        : subCat === "wanted_item"
            ? "Wanted Items"
            : undefined;
    return (
        <div className="lg:mr-20 h-full">
            {/* <AddNewProductForm isEditing={false} categories={categories} /> */}
            <AddNewItemForm mainCategory={subMap} isEditing={false} categories={categories} />
            <div className="w-full h-32"></div>
        </div>
    )
}





