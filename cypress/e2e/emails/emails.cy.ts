describe("Emails settings", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });
  describe("When user edit outgoing email setting", () => {
    it("when user edit blind-copied on all outgoing emails to customers", () => {
      // visit the send emails page
      cy.visit("/dashboard/emails");
      cy.wait(2000);
      // Get the value of the data-selected attribute
      cy.dataCy("checkbox_bcc_outgoing_email")
        .invoke("attr", "data-selected")
        .then((isSelected) => {
          if (!isSelected) {
            cy.dataCy("checkbox_bcc_outgoing_email")
              .should("be.visible")
              .click();
            // add email address
            cy.dataCy("input_bcc_outgoing_email")
              .should("be.visible")
              .clear()
              .type("test@gmail.com");
          } else {
            cy.dataCy("checkbox_bcc_outgoing_email")
              .should("be.visible")
              .click();
            //modal should be visible
            cy.dataCy("confirm_modal").should("be.visible");
            //modal should be visible
            cy.dataCy("confirm_setting").should("be.visible").click();
          }
        });
      //save setting
      cy.dataCy("outgoing_emails_save_btn").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
    it("when user edit blind-copy of delivery receipt emails", () => {
      // visit the send emails page
      cy.visit("/dashboard/emails");
      // Get the value of the data-selected attribute
      cy.dataCy("checkbox_bcc_delivery_email")
        .invoke("attr", "data-selected")
        .then((isSelected) => {
          if (!isSelected) {
            cy.dataCy("checkbox_bcc_delivery_email")
              .should("be.visible")
              .click();
            // add email address
            cy.dataCy("input_bcc_delivery_email")
              .should("be.visible")
              .clear()
              .type("test@gmail.com");
          } else {
            cy.dataCy("checkbox_bcc_delivery_email")
              .should("be.visible")
              .click();
            //modal should be visible
            cy.dataCy("confirm_modal").should("be.visible");
            //modal should be visible
            cy.dataCy("confirm_setting").should("be.visible").click();
          }
        });
      //save setting
      cy.dataCy("outgoing_emails_save_btn").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("When user edit contact form", () => {
    it("when user edit Display contact form on mobile app", () => {
      // visit the send emails page
      cy.visit("/dashboard/emails");
      cy.wait(2000);
      // Get the value of the data-selected attribute
      cy.dataCy("switch_contact_support_email")
        .invoke("attr", "data-selected")
        .then((isSelected) => {
          if (!isSelected) {
            cy.dataCy("switch_contact_support_email")
              .should("be.visible")
              .click();
            // add email address
            cy.dataCy("input_contact_support_email")
              .should("be.visible")
              .clear()
              .type("test@gmail.com");
          } else {
            cy.dataCy("switch_contact_support_email")
              .should("be.visible")
              .click();
            //modal should be visible
            cy.dataCy("confirm_modal").should("be.visible");
            //modal should be visible
            cy.dataCy("confirm_setting").should("be.visible").click();
          }
        });
      //save setting
      cy.dataCy("contact_form_save_btn").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("When user edit Monthly report email", () => {
    it("when user edit Send a report email to me every month", () => {
      // visit the send emails page
      cy.visit("/dashboard/emails");
      cy.wait(2000);
      // Get the value of the data-selected attribute
      cy.dataCy("switch_monthly_report_email")
        .invoke("attr", "data-selected")
        .then((isSelected) => {
          if (!isSelected) {
            cy.dataCy("switch_monthly_report_email")
              .should("be.visible")
              .click();
            // add email address
            cy.dataCy("input_monthly_report_email")
              .should("be.visible")
              .clear()
              .type("test@gmail.com");
          } else {
            cy.dataCy("switch_monthly_report_email")
              .should("be.visible")
              .click();
            //modal should be visible
            cy.dataCy("confirm_modal").should("be.visible");
            //modal should be visible
            cy.dataCy("confirm_setting").should("be.visible").click();
          }
        });
      //save setting
      cy.dataCy("monthly_report_email_save_btn").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
});

export {};
