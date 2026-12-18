import { posts } from '../data/mockPosts';

export function getPosts() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(posts);
        }, 300)
    });
}