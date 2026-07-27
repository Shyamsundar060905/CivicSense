"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectDuplicate = void 0;
const Issue_1 = __importDefault(require("../Schemas/Issue"));
const toRadians = (value) => (value * Math.PI) / 180;
const distanceKm = (lat1, lon1, lat2, lon2) => {
    if (lat1 === undefined ||
        lon1 === undefined ||
        lat2 === undefined ||
        lon2 === undefined) {
        return Number.POSITIVE_INFINITY;
    }
    const radius = 6371;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
            Math.cos(toRadians(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
const tokenize = (value) => new Set(value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3));
const similarity = (left, right) => {
    const a = tokenize(left);
    const b = tokenize(right);
    if (!a.size || !b.size)
        return 0;
    const overlap = [...a].filter((word) => b.has(word)).length;
    return overlap / new Set([...a, ...b]).size;
};
const detectDuplicate = async (issue) => {
    const candidates = await Issue_1.default.find({
        status: { $ne: "closed" },
        category: issue.category,
    })
        .select("title description latitude longitude")
        .sort({ createdAt: -1 })
        .limit(50);
    let bestScore = 0;
    let duplicateGroupId;
    for (const candidate of candidates) {
        const geoScore = distanceKm(issue.latitude, issue.longitude, candidate.latitude, candidate.longitude) <= 0.35
            ? 0.55
            : 0;
        const textScore = similarity(`${issue.title} ${issue.description}`, `${candidate.title} ${candidate.description}`) * 0.45;
        const score = Math.round((geoScore + textScore) * 100);
        if (score > bestScore) {
            bestScore = score;
            duplicateGroupId = String(candidate._id);
        }
    }
    return {
        duplicateScore: bestScore,
        duplicateGroupId: bestScore >= 62 ? duplicateGroupId : undefined,
    };
};
exports.detectDuplicate = detectDuplicate;
