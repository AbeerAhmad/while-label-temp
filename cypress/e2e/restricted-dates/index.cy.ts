describe("Restricted dates", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("When user clicks on create button", () => {
    it("Create restricted date", () => {
      // visit the send notification page
      cy.visit("/dashboard/operational-times");
      cy.get("div")
        .should("be.visible")
        .contains("Restricted dates", { timeout: 30000 })
        .scrollIntoView({ easing: "linear" });

      // click on Add restriction dates button
      cy.dataCy("modal_trigger").click();

      // restricted dates modal should be visible
      cy.dataCy("modal").should("be.visible");

      // click on month select component
      cy.dataCy("select_month").should("be.visible").click();

      // select the first month on the list
      cy.dataCy(`month_0`).should("be.visible").click();

      // click select day component
      cy.dataCy("select_day").should("be.visible").click();
      cy.dataCy("select_day").should("be.visible").click();
      cy.dataCy("select_day").should("be.visible").click();

      // select the first day on the list
      cy.dataCy("day_0").should("be.visible").click();

      cy.dataCy("restrict_all_locations").should("be.visible").click();

      // click on submit button
      cy.dataCy("submit_restricted_date").should("be.visible").click();
    });
  });

  describe("When user click on edit a particular restricted date", () => {
    it("Update an existing restricted date", () => {
      // visit the send notification page
      cy.visit("/dashboard/operational-times");
      cy.get("div")
        .should("be.visible")
        .contains("Restricted dates", { timeout: 30000 })
        .scrollIntoView({ easing: "linear" });

      // click on Edit restricted dates button
      cy.dataCy("restricted_date_edit_0").click();

      // restricted dates modal should be visible
      cy.dataCy("modal").should("be.visible");

      // click on month select component
      cy.dataCy("select_month").should("be.visible").click();

      // select the first month on the list
      cy.dataCy(`month_1`).should("be.visible").click();

      // click select day component
      cy.dataCy("select_day").should("be.visible").click();
      cy.dataCy("select_day").should("be.visible").click();
      cy.dataCy("select_day").should("be.visible").click();

      // select the first day on the list
      cy.dataCy("day_1").should("be.visible").click();

      cy.dataCy("restrict_location_0").should("be.visible").click();

      // click on submit button
      cy.dataCy("submit_restricted_date").should("be.visible").click();
    });
  });

  describe("When user clicks on delete button", () => {
    it("Delete an existing restricted date", () => {
      // visit the send notification page
      cy.visit("/dashboard/operational-times");
      cy.get("div")
        .should("be.visible")
        .contains("Restricted dates", { timeout: 30000 })
        .scrollIntoView({ easing: "linear" });

      // click on Edit restricted dates button
      cy.dataCy("restricted_date_delete_0").click();

      // restricted dates modal should be visible
      cy.dataCy("confirm_modal").should("be.visible");

      cy.dataCy("confirm_delete_restricted_date").should("be.visible").click();
    });
  });
});

export {};
