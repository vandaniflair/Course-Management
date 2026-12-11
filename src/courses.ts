import type { Course } from "./types/course";

export const courses: Course[] = [
    {
        id: 1,
        title: "React",
        description: "Learn React fundamentals and components.",
        price: 1500,
        category: "Frontend",
        image: "https://placehold.co/600x400?text=React",
        instructor: "John Smith",
        rating: 4.8,
        lessons: 25,
        duration: "10 Hours"
    },
    {
        id: 2,
        title: "TypeScript",
        description: "Learn TypeScript types and interfaces.",
        price: 2000,
        category: "Programming",
        image: "https://placehold.co/600x400?text=TypeScript",
        instructor: "John Smith",
        rating: 4.8,
        lessons: 25,
        duration: "10 Hours"
    },
    {
        id: 3,
        title: "Node.js",
        description: "Learn backend development with Node.js.",
        price: 2500,
        category: "Backend",
        image: "https://placehold.co/600x400?text=Node.js",
        instructor: "John Smith",
        rating: 4.8,
        lessons: 25,
        duration: "10 Hours"
    }
]