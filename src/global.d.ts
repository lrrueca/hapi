import 'typed-htmx';

declare module 'hono/jsx' {
    namespace JSX {
        interface HTMLAttributes extends HtmxAttributes {}
    }
}

declare module 'hono' {
    interface ContextVariableMap {
        userId: string;
        accountId: string;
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
        password: string;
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
        received: boolean;
        receivedAt: Date | string | null;
    }

    interface Deployment {
        id: string;
        originId: string;
        deploymentType: string;
        status: string;
        destinationId: string;
        destinationAddressLine1: string;
        destinationAddressLine2: string;
        deploymentDate: Date | string;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
        deploymentItems: DeploymentItem[];
    }

    interface Notification {
        id: string;
        senderId: string;
        receiverId: string;
        status: string;
        message: string;
        link: string;
        readAt: Date | string | null;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    interface ProductVariation {
        id: string;
        productId: string;
        weight: number;
        weightUnit: string;
        packaging: string;
        badge: string;
        imageUrl: string;
        price: number;
        isAvailable: boolean;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    interface Product {
        id: string;
        name: string;
        description: string;
        tags: string[];
        currency: string;
        brand: string;
        variations: ProductVariation[];
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    interface OrderItem {
        id: string;
        product: Product;
        variation: ProductVariation;
        quantity: number;
    }

    interface Order {
        id: string;
        orderBy: {
            accountId: string;
            name: string;
        };
        orderDate: string | Date;
        orderItems: OrderItem[];
        orderStatus:
            | 'processing'
            | 'pending'
            | 'cancelled'
            | 'for-delivery'
            | 'in-transit'
            | 'delivered'
            | 'to-receive'
            | 'received';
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

    interface BadOrderItem {
        id: string;
        product: Product;
        variation: ProductVariation;
        quantity: number;
        reason: string;
    }

    interface BadOrder {
        id: string;
        claimer: {
            accountId: string;
            name: string;
        };
        orderId: string;
        status:
            | 'reported'
            | 'processing'
            | 'pending'
            | 'rejected'
            | 'approved'
            | 'cancelled';
        badOrderItems: BadOrderItem[];
        total: number;
        remarks: string[];
        reviewedAt: Date | string | null;
        createdAt: Date | string;
        updatedAt: Date | string;
        deletedAt: Date | string | null;
    }

    type Json = { [key: string]: any };
}