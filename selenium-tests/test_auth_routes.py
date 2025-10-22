import unittest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
import time
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import sys

class AuthRouteProtectionTest(unittest.TestCase):
    results = []
    def setUp(self):
        self.driver = webdriver.Chrome()
        self.base_url = "http://localhost:5173"  

    def tearDown(self):
        self.driver.quit()

    def test_admin_requires_login(self):
        driver = self.driver
        driver.get(f"{self.base_url}/admin")
        time.sleep(4)
        # Debe redirigir o mostrar login
        try:
            self.assertTrue("login" in driver.current_url or "Iniciar sesión" in driver.page_source)
            AuthRouteProtectionTest.results.append("[OK] Acceso a /admin sin login: correctamente redirigido o muestra login.")
        except AssertionError:
            AuthRouteProtectionTest.results.append("[FAIL] Acceso a /admin sin login: NO redirigió ni mostró login.")
            raise
    def test_login_allows_admin_access(self):
        driver = self.driver
        driver.get(f"{self.base_url}/")
        wait = WebDriverWait(driver, 10)
        try:
            input_correo = wait.until(EC.presence_of_element_located((By.XPATH, "//input[@placeholder='Correo']")))
            input_correo.send_keys("kmarroquing4@miumg.edu.gt")
            input_pass = driver.find_element(By.XPATH, "//input[@placeholder='Contraseña']")
            input_pass.send_keys("123456")
            driver.find_element(By.XPATH, "//button[contains(.,'Ingresar')]").click()
            time.sleep(2)
            driver.get(f"{self.base_url}/admin")
            time.sleep(1)
            self.assertFalse("login" in driver.current_url)
            self.assertIn("Panel", driver.page_source)
            AuthRouteProtectionTest.results.append("[OK] Login y acceso a /admin: acceso permitido y panel visible.")
        except Exception as e:
            AuthRouteProtectionTest.results.append(f"[FAIL] Login y acceso a /admin: {str(e)}")
            raise

    def test_usuario_requires_login(self):
        driver = self.driver
        driver.get(f"{self.base_url}/usuario")
        time.sleep(2)
        try:
            self.assertTrue("login" in driver.current_url or "Iniciar sesión" in driver.page_source)
            AuthRouteProtectionTest.results.append("[OK] Acceso a /usuario sin login: correctamente redirigido o muestra login.")
        except AssertionError:
            AuthRouteProtectionTest.results.append("[FAIL] Acceso a /usuario sin login: NO redirigió ni mostró login.")
            raise

    def test_login_allows_usuario_access(self):
        driver = self.driver
        driver.get(f"{self.base_url}/")
        wait = WebDriverWait(driver, 10)
        try:
            input_correo = wait.until(EC.presence_of_element_located((By.XPATH, "//input[@placeholder='Correo']")))
            input_correo.send_keys("ejemplo1@gmail.com.com")  # Cambia por un usuario válido
            input_pass = driver.find_element(By.XPATH, "//input[@placeholder='Contraseña']")
            input_pass.send_keys("123456")  # Cambia por la contraseña correcta
            driver.find_element(By.XPATH, "//button[contains(.,'Ingresar')]").click()
            time.sleep(2)
            driver.get(f"{self.base_url}/usuario")
            time.sleep(1)
            self.assertFalse("login" in driver.current_url)
            self.assertIn("Panel", driver.page_source)
            AuthRouteProtectionTest.results.append("[OK] Login y acceso a /usuario: acceso permitido y panel visible.")
        except Exception as e:
            AuthRouteProtectionTest.results.append(f"[FAIL] Login y acceso a /usuario: {str(e)}")
            raise

def custom_test_runner():
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(AuthRouteProtectionTest)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    # Guardar resultados entendibles
    with open("selenium-tests/results/selenium_test_results.txt", "w", encoding="utf-8") as f:
        for line in AuthRouteProtectionTest.results:
            f.write(line + "\n")
        f.write(f"\nTotal: {result.testsRun} pruebas, {len(result.failures)} fallidas, {len(result.errors)} errores.\n")
        if result.wasSuccessful():
            f.write("Todas las pruebas pasaron correctamente.\n")
    return result

if __name__ == "__main__":
    custom_test_runner()
