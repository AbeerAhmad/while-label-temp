describe("Category preptime", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("When user clicks on create button", () => {
    it("Create category preptime", () => {
      // visit the operational times page
      cy.visit("/dashboard/operational-times");
      // click on Add preptime button
      cy.dataCy("trigger_create_category_modal").click();
      // create category preptime modal should be visible
      cy.dataCy("modal").should("be.visible");
      // select first category
      cy.dataCy("preptimeCategory_0").should("be.visible").click();
      // select first location
      cy.dataCy(`preptimeLocation_0`).should("be.visible").click();
      // click on submit button
      cy.dataCy("submit_category_preptime").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");

      //Delete category preptime
      cy.dataCy("delete_category_preptime_0").click();
      // confirmation modal should be visible
      cy.dataCy("confirm_modal").should("be.visible");
      cy.dataCy("confirm_delete_category_preptime")
        .should("be.visible")
        .click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
});

export {};
