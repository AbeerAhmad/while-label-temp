describe("Busy mode", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("When user clicks on add busy mode button", () => {
    it("Should pop up create modal and create busy mode", () => {
      // visit the operational times page
      cy.visit("/dashboard/operational-times");
      cy.wait(5000);
      // click on Add busy mode button
      cy.dataCy("busy_mode_modal_trigger").click();
      // create prep time modal should be visible
      cy.dataCy("modal").should("be.visible");
      // increase busy mode minutes
      cy.dataCy("increase_minutes").should("be.visible").click();
      // select location
      cy.dataCy(`select_location_0`).should("be.visible").click();
      // click on submit button
      cy.dataCy("submit_busy_mode").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });

  describe("When user clicks on delete busy mode", () => {
    it("should pop up delete busy mode", () => {
      // visit the operational times page
      cy.visit("/dashboard/operational-times");
      cy.wait(5000);
      // click on delete busy mode
      cy.dataCy("busy_mode_delete_0").click();
      // click on confirm button
      cy.dataCy("confirm_modal").should("be.visible");
      // click on submit button
      cy.dataCy("confirm_delete_busy_mode").should("be.visible").click();
    });
  });
});

export {};
