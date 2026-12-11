import 'typed-htmx';

declare module 'hono/jsx' {
    namespace JSX {
        interface HTMLAttributes extends HtmxAttributes { }
    }
}

declare global {
    interface Account {
        id: string;
        type: string;
        isActive: boolean;
        parentId: string | undefined | null;
        distributorId: string | undefined | null;
        name: string;
        addressLine1: string;
        addressLine2: string;
        phone: string;
        isrCode: string;
        sapCode: string;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    interface User {
        id: string;
        firstName: string;
        middleName: string;
        lastName: string;
        addressLine1: string;
        addressLine2: string;
        phone: string;
        role: string;
        isActive: boolean;
        username: string;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    interface Freezer {
        id: string;
        model: string;
        capacity: number;
        unit: string;
        brand: string;
        yearModel: number;
        barcode: string;
        distributorId: string;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    interface Cabcon {
        id: string;
        codeMonth: string;
        status: boolean;
        startDate: Date | string;
        endDate: Date | string;
        authorId: string;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    interface DeploymentItem {
        id: string;
        freezer: Freezer;
    }

    interface Deployment {
        id: string;
        originId: string;
        originStatus: string;
        destinationId: string;
        destinationStatus: string;
        destinationAddressLine1: string;
        destinationAddressLine2: string;
        deploymentDate: Date | string;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
        deploymentItems: DeploymentItem[];
    }

    interface PulloutItem {
        id: string;
        freezer: Freezer;
    }

    interface Pullout {
        id: string;
        originId: string;
        originStatus: string;
        destinationId: string;
        destinationStatus: string;
        destinationAddressLine1: string;
        destinationAddressLine2: string;
        pulloutDate: Date | string;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
        pulloutItems: PulloutItem[];
    }

    interface SubjectForPullout {
        id: string;
        originId: string;
        originStatus: string;
        destinationId: string;
        destinationStatus: string;
        destinationAddressLine1: string;
        destinationAddressLine2: string;
        pulloutDate: Date | string;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
        pulloutItems: PulloutItem[];
    }

    interface Product {
        id: string;
        name: string;
        description: string;
        price: number;
        tags: string[];
        imageUrl: string;
        weight: number;
        weightUnit: string;
        currency: string;
        brand: string;
        packaging: string;
        badge: string;
        isAvailable: boolean;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    interface Order {
        id: string;
        orderBy: {
            accountId: string;
            name: string;
        }
        orderDate: string | Date;
        orderItems: [
            {
                id: string;
                product: Product;
                quantity: number;
            }
        ];
        orderStatus: 'processing' | 'pending' | 'cancelled' | 'for-delivery' | 'in-transit' | 'delivered' | 'to-receive' | 'received';
        deduction: number;
        discount: number;
        charges: number;
        total: number;
        remarks: string[];
        deliveryDate: Date | string | null;
        dateDelivered: Date | string | null;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    type Json = { [key: string]: any };
}
