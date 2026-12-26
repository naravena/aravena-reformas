const {test,expect}=require('@playwright/test');
test('service shortcuts and contextual quote',async({page})=>{
 await page.goto('/contacto/');
 if(await page.locator('#menuBtn').isVisible()) await page.locator('#menuBtn').click();
 else await page.locator('#serviceToggle').click();
 await page.locator('#catalog a[href="/pintar-puertas-malaga/"]').click();
 await expect(page.locator('#catalog [aria-current=page]')).toHaveText('Pintura de puertas');
 const message=()=>page.locator('main a[href*="wa.me"]').first().evaluate(a=>new URL(a.href).searchParams.get('text'));
 expect(await message()).toContain('puertas');
 await page.locator('[data-language=en]').click();
 expect(await message()).toMatch(/door/i);
});
test('filter, enlarge and move between real photos',async({page})=>{
 await page.goto('/proyectos/');
 await page.locator('[data-project="reparacion-techos"]').click();
 await expect(page.locator('.work-project:visible')).toHaveCount(1);
 await page.locator('.work-photo button:visible').first().click();
 const image=page.locator('dialog img'),src=await image.getAttribute('src');
 await page.keyboard.press('ArrowRight');
 await expect(image).not.toHaveAttribute('src',src);
 await page.keyboard.press('Escape');
 await expect(page.locator('dialog')).not.toBeVisible();
});
