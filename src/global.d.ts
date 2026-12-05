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

    type Json = { [key: string]: any };
}
