"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactionEnum = exports.PostPrivacyEnum = void 0;
var PostPrivacyEnum;
(function (PostPrivacyEnum) {
    PostPrivacyEnum[PostPrivacyEnum["PUBLIC"] = 0] = "PUBLIC";
    PostPrivacyEnum[PostPrivacyEnum["ONLY_ME"] = 1] = "ONLY_ME";
    PostPrivacyEnum[PostPrivacyEnum["FRIENDS"] = 2] = "FRIENDS";
})(PostPrivacyEnum || (exports.PostPrivacyEnum = PostPrivacyEnum = {}));
var ReactionEnum;
(function (ReactionEnum) {
    ReactionEnum[ReactionEnum["LIKE"] = 0] = "LIKE";
    ReactionEnum[ReactionEnum["HAPPY"] = 1] = "HAPPY";
    ReactionEnum[ReactionEnum["SAD"] = 2] = "SAD";
    ReactionEnum[ReactionEnum["LOVE"] = 3] = "LOVE";
})(ReactionEnum || (exports.ReactionEnum = ReactionEnum = {}));
