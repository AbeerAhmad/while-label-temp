describe("Store Credit ", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("When user clicks on create button and creata credit plan with fixed discount", () => {
    it("Create fixed amount credit plan", () => {
      // visit the store credit page
      cy.visit("/dashboard/store-credit");

      // click on create create plan button
      cy.dataCy("create_store_credit_plan").should("be.visible").click();

      // add plan name
      cy.dataCy("input_plan_name")
        .should("be.visible")
        .clear()
        .type("test credit plan feature with fixed amount");

      // add plan label
      cy.dataCy("input_plan_label")
        .should("be.visible")
        .clear()
        .type("Pay $80, Get $100");

      // add plan label
      cy.dataCy("input_amount_in_usd").should("be.visible").clear().type("100");

      // select discount type
      cy.get("select").select(1);

      // add discount type
      cy.dataCy("input_store_credit_discount")
        .should("be.visible")
        .clear()
        .type("80");

      // click on submit button
      cy.dataCy("submit_store_credit_plan").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("When user clicks on create button and creata credit plan with percentage discount", () => {
    it("Create percentage amount credit plan", () => {
      // visit the store credit page
      cy.visit("/dashboard/store-credit");

      // click on create plan button
      cy.dataCy("create_store_credit_plan").should("be.visible").click();

      // add plan name
      cy.dataCy("input_plan_name")
        .should("be.visible")
        .clear()
        .type("test credit plan feature with percentage");

      // add plan label
      cy.dataCy("input_plan_label")
        .should("be.visible")
        .clear()
        .type("Pay $80, Get $100");

      // add plan label
      cy.dataCy("input_amount_in_usd").should("be.visible").clear().type("100");

      // select discount type
      cy.get("select").select(0);

      // add discount type
      cy.dataCy("input_store_credit_discount")
        .should("be.visible")
        .clear()
        .type("80");

      // click on submit button
      cy.dataCy("submit_store_credit_plan").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });

  describe("When user clicks on edit credit plan", () => {
    it("Edit credit plan", () => {
      // visit the store credit page
      cy.visit("/dashboard/store-credit");

      // click on edit plan button
      cy.dataCy("edit_store_credit_plan_button_0").should("be.visible").click();

      // edit plan name
      cy.dataCy("input_plan_name")
        .should("be.visible")
        .clear()
        .type("test edit credit plan feature");

      // add plan label
      cy.dataCy("input_plan_label")
        .should("be.visible")
        .clear()
        .type("Pay $80, Get $100");
      // add plan label
      cy.dataCy("input_amount_in_usd").should("be.visible").clear().type("90");
      // select discount type
      cy.get("select").select(0);

      // add discount type
      cy.dataCy("input_store_credit_discount")
        .should("be.visible")
        .clear()
        .type("70");

      // click on submit button
      cy.dataCy("submit_store_credit_plan").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });

  describe("When user clicks on delete button", () => {
    it("Delete credit plan", () => {
      //  visit the store credit page
      cy.visit("/dashboard/store-credit");
      // click edit coupon button
      cy.dataCy("delete_store_credit_plan_button_0")
        .wait(3000)
        .should("be.visible")
        .click();
      // click on delete confirm button
      cy.dataCy("confirm_delete_store_credit_plan")
        .should("be.visible")
        .click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
});

export {};
