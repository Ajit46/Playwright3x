import{test,expect}from'@playwright/test';

test('BCP',async({browser})=>{
    let adminContext= await browser.newContext();
    let adminPage = await adminContext.newPage();
    let userContext = await browser.newContext();
    let userPage = await userContext.newPage();
    let guestContext = await browser.newContext();
    let guestPage = await guestContext.newPage();
    await adminPage.goto('https://www.google.com');
    await userPage.goto('https://www.facebook.com');
    await guestPage.goto('https://www.twitter.com'); 

    await adminPage.close();
    await userPage.close();
    await guestPage.close();
  

})