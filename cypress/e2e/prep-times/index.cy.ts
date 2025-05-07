describe("Category preptime", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("When user clicks on create button", () => {
    it("Should pop up create modal and create prep time", () => {
      // visit the operational times page
      cy.visit("/dashboard/operational-times");

      // click on Add prep time button
      cy.dataCy("create_prep_time_btn").click();

      // create prep time modal should be visible
      cy.dataCy("modal").should("be.visible");

      // input prep time value
      cy.dataCy("prep_time_input").should("be.visible");
      cy.dataCy("increment").should("be.visible").click();

      // select day of week
      cy.dataCy(`day_btn_0`).should("be.visible").click();

      // select locations
      cy.dataCy("location_0").should("be.visible").click();

      // click on submit button
      cy.dataCy("submit_prep_time").should("be.visible").click();

      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });

  describe("When user clicks on edit", () => {
    it("should pop up edit modal and update prep time", () => {
      // visit the operational times page
      cy.visit("/dashboard/operational-times");

      // click on Add prep time button
      cy.dataCy("prep_time_edit_0").click();

      // edit prep time modal should be visible
      cy.dataCy("modal").should("be.visible");

      // input prep time value
      cy.dataCy("prep_time_input").should("be.visible");
      cy.dataCy("increment").should("be.visible").click();

      // select day of week
      cy.dataCy(`day_btn_1`).should("be.visible").click();

      // select locations
      cy.dataCy("select_all_locations").should("be.visible").click();

      // click on submit button
      cy.dataCy("submit_prep_time").should("be.visible").click();

      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });

  describe("When user clicks on delete", () => {
    it("should pop up edit modal and update prep time", () => {
      // visit the operational times page
      cy.visit("/dashboard/operational-times");

      // click on Add prep time button
      cy.dataCy("prep_time_delete_0").click();

      // edit prep time modal should be visible
      cy.dataCy("confirm_modal").should("be.visible");

      // click on submit button
      cy.dataCy("confirm_delete_prep_time").should("be.visible").click();
    });
  });
});

export {};
