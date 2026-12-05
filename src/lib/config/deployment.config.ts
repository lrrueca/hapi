export const deploymentStatus = [
    {
        originStatus: "processing",
        destinationStatus: "processing"
    },
    {
        originStatus: "pending",
        destinationStatus: "pending"
    },
    {
        originStatus: "cancelled",
        destinationStatus: "cancelled"
    },
    {
        originStatus: "for-delivery",
        destinationStatus: "to-receive"
    },
    {
        originStatus: "in-transit",
        destinationStatus: "to-receive"
    },
    {
        originStatus: "delivered",
        destinationStatus: "received"
    },
]

export const deploymentOriginStatusOptions = [{
    "processing": "Processing",
    "pending": "Pending",
    "cancelled": "Cancelled",
    "for-delivery": "For Delivery",
    "in-transit": "In-Transit",
    "delivered": "Delivered",
}]

export const deploymentDestinationStatusOptions = [{
    "processing": "Processing",
    "pending": "Pending",
    "cancelled": "Cancelled",
    "to-receive": "To Recieve",
    "received": "Received",
}]
