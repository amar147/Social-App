"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRandomSexNums = void 0;
const createRandomSexNums = () => {
    return Math.floor(Math.random() * (999999 - 100000 + 1) + 100000);
};
exports.createRandomSexNums = createRandomSexNums;
