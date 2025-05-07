Cypress.Commands.add("dataCy", (value: string) => {
  cy.get(`[data-cy=${value}]`);
});

//Caching session when login via page visit
Cypress.Commands.add("login", (email, password) => {
  cy.session([email, password], () => {
    const emailInput = email ?? (Cypress.env("CYPRESS_EMAIL") as string);
    const passwordInput =
      password ?? (Cypress.env("CYPRESS_PASSWORD") as string);
    const storeName = Cypress.env("CYPRESS_STORE_NAME") as string;
    cy.visit("/signin");
    cy.dataCy("email_input").type(emailInput);
    cy.dataCy("password_input").type(passwordInput);
    cy.dataCy("login_button").click();

    // Check if the sign-in was successful and the user is redirected to the dashboard
    cy.location("pathname", { timeout: 10000 }).should(
      "include",
      "/select-store",
    );
    cy.get("span").contains("View dashboard").should("be.visible");

    cy.get("body").then(($body) => {
      if ($body.find(`span[data-cy=${storeName}]`).length > 0) {
        cy.dataCy(storeName).click();
      } else {
        return cy.get("span").contains("View dashboard").first().click();
      }
    });

    cy.url().should("include", "/dashboard");
  });
});

export {};
