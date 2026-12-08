import api from "./api";

export const analyzeFood = (food) => {
    return api.post("/ai/analyze", food);
};