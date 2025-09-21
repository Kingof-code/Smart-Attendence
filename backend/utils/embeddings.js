// utilities for comparing embeddings
function euclideanDistance(a = [], b = []) {
    if (!a || !b || a.length !== b.length) return Infinity;
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        const d = (a[i] - b[i]);
        sum += d * d;
    }
    return Math.sqrt(sum);
}

function cosineSimilarity(a = [], b = []) {
    if (!a || !b || a.length !== b.length) return -1;
    let dot = 0,
        na = 0,
        nb = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        na += a[i] * a[i];
        nb += b[i] * b[i];
    }
    if (na === 0 || nb === 0) return -1;
    return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

module.exports = { euclideanDistance, cosineSimilarity };