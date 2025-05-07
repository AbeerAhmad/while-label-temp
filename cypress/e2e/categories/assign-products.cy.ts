describe("Assign products to categories", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("When user wants to assign items for a specific category", () => {
    it("should redirect to assign items page and let user perform the ops", () => {
      cy.visit("/dashboard/categories");

      // should redirect to assign products page
      cy.dataCy("menu_0").should("be.visible").click();
      cy.dataCy("assign_item_0").should("be.visible").click();

      // checking for heading on new page instead of page url because page url is dynamic
      cy.dataCy("heading_text").should("be.visible").contains("Assign items");

      cy.dataCy("products_table").should("be.visible");

      cy.dataCy("product_0").should("be.visible").click();

      cy.dataCy("save_btn").should("be.visible").click();

      cy.dataCy("success_toast").should("be.visible");

      // should redirect back to categories page
      cy.url().should("include", "/dashboard/categories");
    });
  });
});

export {};
