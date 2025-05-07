function generateRandomString() {
  const length = Math.floor(Math.random() * 6) + 4;
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let couponCode = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    couponCode += characters.charAt(randomIndex);
  }
  return couponCode;
}

describe("Coupons page", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("When user clicks on create button and creata coupon with fixed amount", () => {
    it("Create fixed amount coupon code", () => {
      // visit the coupons page
      cy.visit("/dashboard/coupons");

      // click on create coupon button
      cy.dataCy("create_coupon_button").click();

      // add discount code
      cy.dataCy("input_discount_code")
        .should("be.visible")
        .clear()
        .type(generateRandomString());

      // add discount amount
      cy.dataCy("input_discount_amount")
        .should("be.visible")
        .clear()
        .type("15");

      // click on submit button
      cy.dataCy("submit_coupon").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("When user clicks on create button and creata coupon with percentage amount", () => {
    it("Create percentage amount coupon code", () => {
      // visit the coupons page
      cy.visit("/dashboard/coupons");

      // click on create coupon button
      cy.dataCy("create_coupon_button").click();

      // add discount code
      cy.dataCy("input_discount_code")
        .should("be.visible")
        .clear()
        .type(generateRandomString());

      // select discount type
      cy.dataCy("select_discount_type").should("be.visible").click();
      cy.dataCy("select_item_1").should("be.visible").click();

      // add discount amount
      cy.dataCy("input_discount_amount")
        .should("be.visible")
        .clear()
        .type("15");

      // click on submit button
      cy.dataCy("submit_coupon").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("When user clicks on create button and creata coupon with percentage amount and with number of usage", () => {
    it("Create percentage amount coupon code", () => {
      // visit the coupons page
      cy.visit("/dashboard/coupons");

      // click on create coupon button
      cy.dataCy("create_coupon_button").click();

      // add discount code
      cy.dataCy("input_discount_code")
        .should("be.visible")
        .clear()
        .type(generateRandomString());

      // select discount type
      cy.dataCy("select_discount_type").should("be.visible").click();
      cy.dataCy("select_item_1").should("be.visible").click();

      // add discount amount
      cy.dataCy("input_discount_amount")
        .should("be.visible")
        .clear()
        .type("15");

      // select usage limit
      cy.dataCy("select_usage_limit").click();

      //select number of usage
      cy.dataCy("select_item_3").should("be.visible").click();

      // click on submit button
      cy.dataCy("submit_coupon").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("When user clicks on edit button", () => {
    it("Edit coupon code", () => {
      // visit the coupons page
      cy.visit("/dashboard/coupons");
      // click edit coupon button
      cy.dataCy("coupon_menu_0").should("be.visible").click();
      // click edit coupon button
      cy.dataCy("edit_coupon").should("be.visible").click();
      // add discount code
      cy.dataCy("input_discount_code")
        .should("be.visible")
        .clear()
        .type(generateRandomString());
      // Get the value of the data-selected attribute
      cy.dataCy("select_minimum_spend_amount")
        .invoke("attr", "data-selected")
        .then((isSelected) => {
          if (!isSelected) {
            cy.dataCy("select_minimum_spend_amount").click();
          }
        });
      // add discount code
      cy.dataCy("input_minimum_spending_amount")
        .should("be.visible")
        .clear()
        .type("100");

      // click on submit button
      cy.dataCy("submit_coupon").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("When user clicks on activate or deactivate button", () => {
    it("Edit coupon code", () => {
      // visit the coupons page
      cy.visit("/dashboard/coupons");
      // click edit coupon button
      cy.dataCy("coupon_menu_0").should("be.visible").click();
      // click edit coupon button
      cy.dataCy("coupon_visibiity").should("be.visible").click();
      // click on submit button
      cy.dataCy("confirm_coupon_visibility").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
});

export {};
