import api from "./api";

export const donateFood = (food) => {
    return api.post("/food/donate", food);
};

export const getAvailableFood = () => {
    return api.get("/food/all");
};

export const getMyDonations = (email) => {
    return api.get(`/food/my-donations?email=${email}`);
};