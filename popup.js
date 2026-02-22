document.getElementById('copyPrice').addEventListener('click', async () => {
  // Récupère la valeur de la remise
  const discount = parseFloat(document.getElementById('discount').value) || 0;

  // Récupère l'onglet actif
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Exécute le script
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (userDiscount) => {
      // 1.
      const prices = Array.from(
        document.querySelectorAll('table.css-1vwotq4 tbody tr td:nth-child(3)')
      )
        .map(td => parseFloat(td.innerText.replace(',', '.').replace(/[^0-9.]/g, '')))
        .filter(n => !isNaN(n));

      // 2.
      if (prices.length === 0) return null;

      // 3.
      const lowest = Math.min(...prices);

      // 4.
      const finalPrice = lowest * (1 - userDiscount / 100);

      // 5.
      return finalPrice.toFixed(2);
    },
    args: [discount],
  }, (injectionResults) => {
    const status = document.getElementById('status');
    if (injectionResults && injectionResults[0] && injectionResults[0].result) {
      const finalPrice = injectionResults[0].result;
      // 6.
      navigator.clipboard.writeText(finalPrice);
      status.innerText = `Prix copié : ${finalPrice} $`;
    } else {
      status.innerText = 'Impossible de récupérer le prix.';
    }
  });
});
