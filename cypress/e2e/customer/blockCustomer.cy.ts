describe("Block/Unblock Customer", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("Block/unblock a customer", () => {
    it("should block a customer if its active", () => {
      // visit the send customer page
      cy.visit("/dashboard/customers");

      cy.dataCy("trigger_dropdown").should("be.visible").first().click();

      cy.dataCy("block_unblock_customer").should("be.visible").click();

      cy.dataCy("block_unblock_customer_success_button")
        .should("be.visible")
        .click();

      cy.dataCy("success_toast").should("be.visible");
    });

    it("should unblock a customer if it deactivated", () => {
      // visit the send customer page
      cy.visit("/dashboard/customers");

      cy.dataCy("trigger_dropdown").should("be.visible").first().click();

      cy.dataCy("block_unblock_customer").should("be.visible").click();

      cy.dataCy("block_unblock_customer_success_button")
        .should("be.visible")
        .click();

      cy.dataCy("success_toast").should("be.visible");
    });
  });
});

export {};
