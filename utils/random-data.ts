export function randomString(prefix: string = 'user'): string {
    const token = Math.random().toString(36).slice(2, 10);
    return `${prefix}_${token}`;
}

export function randomEmail(): string {
    return `${randomString('qa')}@example.test`;
}
