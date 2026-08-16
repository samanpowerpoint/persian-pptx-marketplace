/**
 * Conventional Commits — SRS §16. Enforced by Husky's commit-msg hook so
 * a non-conforming commit message can't land, keeping the changelog
 * readable without manual discipline.
 */
module.exports = {
  extends: ["@commitlint/config-conventional"],
};
