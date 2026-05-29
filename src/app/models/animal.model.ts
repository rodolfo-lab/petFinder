export interface Animal {
    id: number;
    title: string;
    description: string;
    type?: string;
    location: {
        latitude: number;
        longitude: number;
    }
    image: string;
    timestamp?: string;
}