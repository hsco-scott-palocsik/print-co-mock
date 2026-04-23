require 'selenium-webdriver'

COLLECTION_URL = 'https://shop.modafabrics.com/category/wildbriar-october'

STYLE_NAMES = [
  'Garden Song',
  'Flutter Vine',
  'Blossoms',
  'Pom Poms',
  'Maidens Bow',
  'Tending The Earth',
  'Honeycomb',
  'Flower Girl',
  'Pebbles'
  # add more styles here
]

CHROME_OPTIONS = -> {
  opts = Selenium::WebDriver::Chrome::Options.new
  opts.add_argument('--headless=new')
  opts.add_argument('--disable-gpu')
  opts.add_argument('--no-sandbox')
  opts.add_argument('--window-size=1280,900')
  opts.add_argument('--disable-blink-features=AutomationControlled')
  opts.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36')
  opts.add_argument('--log-level=3')
  opts.add_argument('--silent')
  opts.add_argument('--disable-logging')
  opts
}

CHROME_SERVICE = -> {
  Selenium::WebDriver::Chrome::Service.new(log: File::NULL)
}

def scrape_product(url, collection_name)
  client = Selenium::WebDriver::Remote::Http::Default.new
  client.read_timeout = 120
  driver = Selenium::WebDriver.for :chrome, options: CHROME_OPTIONS.call, service: CHROME_SERVICE.call, http_client: client
  driver.manage.timeouts.page_load = 90
  driver.get(url)
  sleep 12

  title_raw = driver.execute_script("return document.querySelector('h1.mk-product-title')?.innerText?.trim() || ''")
  color = title_raw.split.drop(1).take_while { |w| w !~ /\A\d/ }.join(' ')

  sku = nil
  upc = nil
  driver.find_elements(css: 'p.mk-product-info').each do |el|
    text = el.text.strip
    sku = el.find_element(css: 'b').text.strip if text.start_with?('Stock #:')
    upc = el.find_element(css: 'b').text.strip if text.start_with?('UPC:')
  rescue Selenium::WebDriver::Error::NoSuchElementError
    next
  end

  image_url = driver.execute_script("return document.querySelector('img.mk-product-image, .mk-product-image img, img[class*=\"product\"]')?.src || ''")

  style_paras = driver.execute_script("return Array.from(document.querySelectorAll('p:not([class])')).map(p => p.innerText.trim()).filter(t => t.length > 0)")
  style = STYLE_NAMES.find { |s| style_paras.any? { |para| para.start_with?(s) } }

  { title: title_raw, color: color, sku: sku, upc: upc, url: url, image_url: image_url, style: style }
ensure
  driver&.quit
end

namespace :scrape do
  desc 'Scrape products from a Moda collection page (Usage: rake scrape:collection URL=...)'
  task :collection do
    url        = ENV['URL'] || COLLECTION_URL || abort('No URL set. Set COLLECTION_URL in the rake file or pass URL=<url>')
    collection = ENV['COLLECTION'] || ''
    concurrency = (ENV['CONCURRENCY'] || '4').to_i

    puts "Loading collection page: #{url}"
    product_links = nil
    client = Selenium::WebDriver::Remote::Http::Default.new
    client.read_timeout = 120
    driver = Selenium::WebDriver.for :chrome, options: CHROME_OPTIONS.call, service: CHROME_SERVICE.call, http_client: client
    driver.manage.timeouts.page_load = 90
    begin
      driver.get(url)
      sleep 10
      product_links = driver.find_elements(css: 'a[href*="/product/"]')
                            .map { |a| a.attribute('href') }
                            .map { |h| h.split('?').first }
                            .uniq
    ensure
      driver.quit
    end

    puts "Found #{product_links.length} products. Scraping with #{concurrency} concurrent browsers...\n\n"

    mutex = Mutex.new
    results = []
    queue = product_links.each_with_index.map { |link, i| [link, i + 1] }

    workers = concurrency.times.map do
      Thread.new do
        Thread.current.report_on_exception = false
        loop do
          item = mutex.synchronize { queue.shift }
          break unless item
          link, idx = item

          mutex.synchronize { print "  [#{idx}/#{product_links.length}] #{link} ...\n" }
          info = scrape_product(link, collection)
          mutex.synchronize do
            results << info
            puts "  [#{idx}] done — Color: #{info[:color] || 'N/A'}, SKU: #{info[:sku] || 'N/A'}, UPC: #{info[:upc] || 'N/A'}"
          end
        end
      end
    end
    workers.each(&:join)

    output = results.reject { |r| r[:sku]&.include?('ASST') }.sort_by { |r| r[:url] }.map do |r|
      "#{r[:title]} | Style: #{r[:style] || 'N/A'} | Color: #{r[:color]} | SKU: #{r[:sku]} | UPC: #{r[:upc]} | Image: #{r[:image_url]}"
    end.join("\n")

    puts "\n#{'=' * 60}\nRESULTS (#{results.length} products)\n#{'=' * 60}\n#{output}"
  end
end
