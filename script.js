(function () {
	'use strict';

	// ========================================================
	// TINY SLIDER INITIALIZATION (TESTIMONIALS)
	// ========================================================
	var initTinySlider = function () {
		var el = document.querySelectorAll('.testimonial-slider');

		if (el.length > 0 && typeof tns === 'function') {
			try {
				var slider = tns({
					container: '.testimonial-slider',
					items: 1,
					axis: "horizontal",
					controlsContainer: "#testimonial-nav",
					swipeAngle: false,
					speed: 700,
					nav: true,
					controls: true,
					autoplay: true,
					autoplayHoverPause: true,
					autoplayTimeout: 4500,
					autoplayButtonOutput: false
				});
			} catch (e) {
				console.log("TinySlider init info:", e);
			}
		}
	};
	initTinySlider();

	// ========================================================
	// QUANTITY PLUS / MINUS
	// ========================================================
	var sitePlusMinus = function () {
		var quantity = document.getElementsByClassName('quantity-container');

		function createBindings(quantityContainer) {
			var quantityAmount = quantityContainer.getElementsByClassName('quantity-amount')[0];
			var increase = quantityContainer.getElementsByClassName('increase')[0];
			var decrease = quantityContainer.getElementsByClassName('decrease')[0];
			if (!quantityAmount) return;

			if (increase) {
				increase.addEventListener('click', function (e) {
					e.preventDefault();
					var value = parseInt(quantityAmount.value, 10);
					value = isNaN(value) ? 1 : value;
					value++;
					quantityAmount.value = value;
					quantityAmount.dispatchEvent(new Event('change'));
				});
			}
			if (decrease) {
				decrease.addEventListener('click', function (e) {
					e.preventDefault();
					var value = parseInt(quantityAmount.value, 10);
					value = isNaN(value) ? 1 : value;
					if (value > 1) value--;
					quantityAmount.value = value;
					quantityAmount.dispatchEvent(new Event('change'));
				});
			}
		}

		for (var i = 0; i < quantity.length; i++) {
			createBindings(quantity[i]);
		}
	};
	sitePlusMinus();

	// ========================================================
	// PRODUCT DATABASE FOR QUOTATION & SHOP (100% LOCAL ASSETS)
	// ========================================================
	window.POS_PRODUCTS = {
		'POS-A480': {
			id: 'POS-A480',
			name: 'Resma Papel A4 80g Navigator / Chamex',
			category: 'Papel & Impressão',
			priceMT: 320,
			priceEUR: 4.85,
			image: 'images/img002.jpg'
		},
		'POS-TN85': {
			id: 'POS-TN85',
			name: 'Toner Laser LaserJet HP 85A / Canon Original',
			category: 'Consumíveis & Toners',
			priceMT: 4250,
			priceEUR: 64.90,
			image: 'images/toner.png'
		},
		'POS-ES12': {
			id: 'POS-ES12',
			name: 'Conjunto Esferográficas Executivas (Caixa 12)',
			category: 'Escrita & Blocos',
			priceMT: 930,
			priceEUR: 14.20,
			image: 'images/caneta.jpg'
		},
		'POS-OR04': {
			id: 'POS-OR04',
			name: 'Organizador de Secretária Multifunções Ergonómico',
			category: 'Equipamento & Mesa',
			priceMT: 1480,
			priceEUR: 22.50,
			image: 'images/product-organizer-hd.png'
		},
		'POS-CD01': {
			id: 'POS-CD01',
			name: 'Caderno Executivo Capa Rígida Pautado POS',
			category: 'Escrita & Blocos',
			priceMT: 450,
			priceEUR: 6.80,
			image: 'images/hero-supplies-hd.png'
		},
		'POS-ARV2': {
			id: 'POS-ARV2',
			name: 'Pastas de Arquivo de Alavanca Larga A4 (Kit 5)',
			category: 'Arquivo & Pastas',
			priceMT: 850,
			priceEUR: 12.90,
			image: 'images/pasta de arquivo.jpg'
		},
		'POS-CDER': {
			id: 'POS-CDER',
			name: 'Cadeira de Escritório Ergonómica com Apoio Lombar',
			category: 'Mobiliário & Ergonomia',
			priceMT: 9500,
			priceEUR: 145.00,
			image: 'images/mesa de escritorio.jpg'
		},
		'POS-DST0': {
			id: 'POS-DST0',
			name: 'Destruidora de Papel e Cartões de Corte Cruzado',
			category: 'Equipamento & Mesa',
			priceMT: 6200,
			priceEUR: 95.00,
			image: 'images/mesa de escritorio.jpg'
		}
	};

	// ========================================================
	// QUOTATION BASKET & DRAWER MANAGEMENT
	// ========================================================
	var quoteStorageKey = 'pos_quote_items_v2';

	function getQuoteItems() {
		try {
			var saved = localStorage.getItem(quoteStorageKey);
			return saved ? JSON.parse(saved) : [];
		} catch (e) {
			return [];
		}
	}

	function saveQuoteItems(items) {
		try {
			localStorage.setItem(quoteStorageKey, JSON.stringify(items));
		} catch (e) { }
		updateQuoteBadges();
		renderQuoteDrawer();
		if (typeof window.renderCartTable === 'function') {
			window.renderCartTable();
		}
	}

	window.addQuoteItem = function (sku) {
		var product = window.POS_PRODUCTS[sku];
		if (!product) return;

		var items = getQuoteItems();
		var existing = items.find(function (item) { return item.id === sku; });
		if (existing) {
			existing.qty = (existing.qty || 1) + 1;
		} else {
			items.push({
				id: product.id,
				name: product.name,
				priceMT: product.priceMT,
				priceEUR: product.priceEUR,
				image: product.image,
				qty: 1
			});
		}
		saveQuoteItems(items);
		openQuoteDrawer();

		// Visual notification
		showToast(product.name + ' adicionado à lista de cotação!');
	};

	window.removeQuoteItem = function (index) {
		var items = getQuoteItems();
		items.splice(index, 1);
		saveQuoteItems(items);
	};

	window.updateQuoteItemQty = function (index, newQty) {
		var items = getQuoteItems();
		if (items[index]) {
			items[index].qty = Math.max(1, parseInt(newQty, 10) || 1);
			saveQuoteItems(items);
		}
	};

	function updateQuoteBadges() {
		var items = getQuoteItems();
		var totalQty = items.reduce(function (acc, item) { return acc + (item.qty || 1); }, 0);
		var badges = document.querySelectorAll('.cart-badge');
		badges.forEach(function (badge) {
			badge.textContent = totalQty;
			badge.style.display = totalQty > 0 ? 'flex' : 'none';
		});
	}

	function renderQuoteDrawer() {
		var container = document.getElementById('drawerItemsContainer');
		var totalContainer = document.getElementById('drawerTotalMT');
		if (!container) return;

		var items = getQuoteItems();
		if (items.length === 0) {
			container.innerHTML = '<div class="text-center py-5 text-muted"><i class="fas fa-shopping-bag fa-3x mb-3 text-secondary opacity-50"></i><p>A sua lista de cotação está vazia.</p><a href="shop.html" class="btn btn-sm btn-primary mt-2">Explorar Catálogo</a></div>';
			if (totalContainer) totalContainer.textContent = '0 unidades';
			return;
		}

		var html = '';
		var totalUnits = 0;
		items.forEach(function (item, idx) {
			var qty = item.qty || 1;
			totalUnits += qty;
			html += '<div class="drawer-item">' +
				'<img src="' + item.image + '" alt="' + item.name + '">' +
				'<div class="drawer-item-info">' +
				'<div class="drawer-item-title">' + item.name + '</div>' +
				'<div class="drawer-item-price">Qtd: <strong>' + qty + ' un.</strong> &bull; Sob Cotação</div>' +
				'</div>' +
				'<button class="drawer-item-remove" onclick="removeQuoteItem(' + idx + ')" title="Remover">&times;</button>' +
				'</div>';
		});
		container.innerHTML = html;
		if (totalContainer) totalContainer.textContent = totalUnits + (totalUnits === 1 ? ' unidade' : ' unidades');
	}

	window.openQuoteDrawer = function () {
		var drawer = document.getElementById('quoteDrawer');
		var backdrop = document.getElementById('drawerBackdrop');
		if (drawer) drawer.classList.add('open');
		if (backdrop) backdrop.classList.add('show');
	};

	window.closeQuoteDrawer = function () {
		var drawer = document.getElementById('quoteDrawer');
		var backdrop = document.getElementById('drawerBackdrop');
		if (drawer) drawer.classList.remove('open');
		if (backdrop) backdrop.classList.remove('show');
	};

	window.sendQuoteWhatsApp = function () {
		var items = getQuoteItems();
		if (items.length === 0) {
			alert('Por favor adicione pelo menos um produto à lista de cotação.');
			return;
		}

		var text = "Olá POS Pro-Office Solution!\nGostaria de solicitar uma proposta / cotação formal para a minha empresa com os seguintes artigos:\n\n";
		var totalUnits = 0;
		items.forEach(function (item, idx) {
			var qty = item.qty || 1;
			totalUnits += qty;
			text += (idx + 1) + ". " + item.name + " (REF: " + item.id + ") — Qtd: " + qty + " un.\n";
		});
		text += "\nTotal de Artigos Solicitados: " + totalUnits + " un. (Sob Cotação B2B)";
		text += "\n\nEmpresa: \nNUIT: \nContacto / Responsável: \nMorada de Entrega: Maputo / Província: ";

		var url = "https://wa.me/258845686905?text=" + encodeURIComponent(text);
		window.open(url, '_blank');
	};

	function showToast(message) {
		var toast = document.createElement('div');
		toast.className = 'pos-toast';
		toast.style.cssText = 'position:fixed;bottom:90px;right:24px;background:#141545;color:#ffffff;padding:12px 20px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.25);z-index:9999;font-size:14px;border-left:4px solid #F59E0B;transition:all 0.3s ease;';
		toast.innerHTML = '<i class="fas fa-check-circle text-warning me-2"></i> ' + message;
		document.body.appendChild(toast);
		setTimeout(function () {
			toast.style.opacity = '0';
			toast.style.transform = 'translateY(10px)';
			setTimeout(function () { toast.remove(); }, 300);
		}, 3000);
	}

	// ========================================================
	// HERO BACKGROUND ANIMATION: "Executive Paper & Blueprint Dynamics"
	// ========================================================
	function mountCanvasOnContainer(canvas, container) {
		if (!canvas || !container) return;

		var ctx = canvas.getContext('2d');
		if (!ctx) return;

		var width = 0;
		var height = 0;
		var dpr = Math.min(window.devicePixelRatio || 1, 2);
		var isVisible = true;
		var animFrameId = null;
		var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		// Mouse tracking with smooth spring damping
		var mouse = {
			x: 0,
			y: 0,
			targetX: 0,
			targetY: 0,
			active: false
		};

		function resize() {
			var rect = container.getBoundingClientRect();
			width = rect.width || window.innerWidth;
			height = rect.height || 600;

			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			canvas.style.width = width + 'px';
			canvas.style.height = height + 'px';

			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.scale(dpr, dpr);

			if (!mouse.active) {
				mouse.x = width * 0.5;
				mouse.y = height * 0.45;
				mouse.targetX = mouse.x;
				mouse.targetY = mouse.y;
			}
		}

		window.addEventListener('resize', resize, { passive: true });
		resize();

		container.addEventListener('mousemove', function (e) {
			var rect = container.getBoundingClientRect();
			mouse.targetX = e.clientX - rect.left;
			mouse.targetY = e.clientY - rect.top;
			mouse.active = true;
		}, { passive: true });

		container.addEventListener('mouseleave', function () {
			mouse.targetX = width * 0.5;
			mouse.targetY = height * 0.45;
		}, { passive: true });

		// 3D rotation projection helper
		function rotate3D(x, y, z, rx, ry, rz) {
			// Rotation X
			var y1 = y * Math.cos(rx) - z * Math.sin(rx);
			var z1 = y * Math.sin(rx) + z * Math.cos(rx);
			// Rotation Y
			var x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
			var z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
			// Rotation Z
			var x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
			var y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
			return { x: x3, y: y3, z: z2 };
		}

		// 1. Floating ISO A4 Paper Sheets (Folhas de Papel Executivas 3D)
		var sheets = [];
		var sheetCount = 8;
		for (var i = 0; i < sheetCount; i++) {
			var baseW = 34 + Math.random() * 48; // 34px - 82px
			var baseH = baseW * 1.414;          // Standard ISO A4 proportion
			sheets.push({
				x: Math.random() * (width || 1200),
				y: Math.random() * (height || 600),
				zDepth: 0.35 + Math.random() * 0.85,
				w: baseW,
				h: baseH,
				rx: Math.random() * Math.PI * 2,
				ry: Math.random() * Math.PI * 2,
				rz: Math.random() * Math.PI * 2,
				vx: (Math.random() - 0.5) * 0.3,
				vy: 0.12 + Math.random() * 0.28,
				vrx: (Math.random() - 0.5) * 0.007,
				vry: (Math.random() - 0.5) * 0.009,
				vrz: (Math.random() - 0.5) * 0.005,
				swaySpeed: 0.0016 + Math.random() * 0.002,
				swayAmp: 14 + Math.random() * 24,
				swayOffset: Math.random() * Math.PI * 2,
				hasFold: Math.random() > 0.25,
				linesCount: Math.floor(2 + Math.random() * 3),
				opacity: 0.09 + Math.random() * 0.13
			});
		}

		// 2. Floating Paperclips (Clipes Metálicos de Escritório)
		var clips = [];
		var clipCount = 5;
		for (var c = 0; c < clipCount; c++) {
			clips.push({
				x: Math.random() * (width || 1200),
				y: Math.random() * (height || 600),
				zDepth: 0.5 + Math.random() * 0.7,
				size: 20 + Math.random() * 16,
				rx: Math.random() * Math.PI * 2,
				ry: Math.random() * Math.PI * 2,
				rz: Math.random() * Math.PI * 2,
				vx: (Math.random() - 0.5) * 0.22,
				vy: 0.1 + Math.random() * 0.22,
				vrx: (Math.random() - 0.5) * 0.012,
				vry: (Math.random() - 0.5) * 0.014,
				vrz: (Math.random() - 0.5) * 0.008,
				opacity: 0.14 + Math.random() * 0.16
			});
		}

		// 3. Ambient Volumetric Glow Orbs (Aurora suave corporativa)
		var orbs = [
			{ xRatio: 0.72, yRatio: 0.32, r: 440, color: 'rgba(27, 69, 158, 0.26)', pulseSpeed: 0.0016, pulsePhase: 0 },
			{ xRatio: 0.22, yRatio: 0.48, r: 360, color: 'rgba(0, 130, 157, 0.20)', pulseSpeed: 0.0019, pulsePhase: 1.6 },
			{ xRatio: 0.52, yRatio: 0.82, r: 280, color: 'rgba(245, 158, 11, 0.08)', pulseSpeed: 0.0013, pulsePhase: 3.2 }
		];

		// 4. Floating Micro-particles / Paper Fiber Specks
		var specks = [];
		var speckCount = 26;
		for (var s = 0; s < speckCount; s++) {
			specks.push({
				x: Math.random() * (width || 1200),
				y: Math.random() * (height || 600),
				r: 1 + Math.random() * 1.8,
				vx: (Math.random() - 0.5) * 0.18,
				vy: -0.12 - Math.random() * 0.22,
				opacity: 0.16 + Math.random() * 0.35,
				pulse: Math.random() * Math.PI * 2
			});
		}

		// Draw Paperclip wireframe in 3D
		function drawPaperclip(cx, cy, size, rx, ry, rz, opacity) {
			var w = size * 0.36;
			var h = size;
			var rawPoints = [
				{ x: -w * 0.5, y: h * 0.38 },
				{ x: -w * 0.5, y: -h * 0.34 },
				{ x: 0,        y: -h * 0.5 },
				{ x: w * 0.5,  y: -h * 0.34 },
				{ x: w * 0.5,  y: h * 0.34 },
				{ x: 0.2 * w,  y: h * 0.5 },
				{ x: -0.1 * w, y: h * 0.5 },
				{ x: -0.2 * w, y: h * 0.34 },
				{ x: -0.2 * w, y: -h * 0.2 },
				{ x: 0,        y: -h * 0.3 },
				{ x: 0.2 * w,  y: -h * 0.2 },
				{ x: 0.2 * w,  y: h * 0.14 }
			];

			ctx.save();
			ctx.beginPath();
			for (var i = 0; i < rawPoints.length; i++) {
				var rot = rotate3D(rawPoints[i].x, rawPoints[i].y, 0, rx, ry, rz);
				var px = cx + rot.x;
				var py = cy + rot.y;
				if (i === 0) ctx.moveTo(px, py);
				else ctx.lineTo(px, py);
			}
			ctx.strokeStyle = 'rgba(0, 210, 255, ' + opacity + ')';
			ctx.lineWidth = 1.3;
			ctx.lineCap = 'round';
			ctx.lineJoin = 'round';
			ctx.stroke();
			ctx.restore();
		}

		// Draw ISO A4 Sheet in 3D
		function drawSheet(cx, cy, w, h, rx, ry, rz, hasFold, linesCount, opacity) {
			var hw = w * 0.5;
			var hh = h * 0.5;
			var fold = hasFold ? Math.min(w * 0.26, 14) : 0;

			var pts = [
				{ x: -hw, y: -hh },
				{ x: hw - fold, y: -hh },
				{ x: hw, y: -hh + fold },
				{ x: hw, y: hh },
				{ x: -hw, y: hh }
			];

			var rotPts = [];
			for (var p = 0; p < pts.length; p++) {
				var r = rotate3D(pts[p].x, pts[p].y, 0, rx, ry, rz);
				rotPts.push({ x: cx + r.x, y: cy + r.y });
			}

			ctx.save();

			// Sheet Surface Fill (sutil papel translúcido)
			ctx.beginPath();
			ctx.moveTo(rotPts[0].x, rotPts[0].y);
			for (var i = 1; i < rotPts.length; i++) {
				ctx.lineTo(rotPts[i].x, rotPts[i].y);
			}
			ctx.closePath();

			var fillGrad = ctx.createLinearGradient(rotPts[0].x, rotPts[0].y, rotPts[3].x, rotPts[3].y);
			fillGrad.addColorStop(0, 'rgba(255, 255, 255, ' + (opacity * 0.42) + ')');
			fillGrad.addColorStop(1, 'rgba(124, 231, 250, ' + (opacity * 0.16) + ')');
			ctx.fillStyle = fillGrad;
			ctx.fill();

			// Sheet Edge Stroke
			ctx.strokeStyle = 'rgba(255, 255, 255, ' + (opacity * 1.4) + ')';
			ctx.lineWidth = 1.0;
			ctx.stroke();

			// Dog-ear folded corner
			if (hasFold && fold > 0) {
				var c1 = rotate3D(hw - fold, -hh, 0, rx, ry, rz);
				var c2 = rotate3D(hw, -hh + fold, 0, rx, ry, rz);
				var cCorner = rotate3D(hw - fold, -hh + fold, 0, rx, ry, rz);

				ctx.beginPath();
				ctx.moveTo(cx + c1.x, cy + c1.y);
				ctx.lineTo(cx + cCorner.x, cy + cCorner.y);
				ctx.lineTo(cx + c2.x, cy + c2.y);
				ctx.closePath();
				ctx.fillStyle = 'rgba(0, 180, 220, ' + (opacity * 0.75) + ')';
				ctx.fill();
				ctx.strokeStyle = 'rgba(255, 255, 255, ' + (opacity * 1.6) + ')';
				ctx.lineWidth = 0.8;
				ctx.stroke();
			}

			// Minimalist Document Text Lines
			if (linesCount > 0) {
				ctx.strokeStyle = 'rgba(255, 255, 255, ' + (opacity * 0.65) + ')';
				ctx.lineWidth = 0.8;
				var stepY = h / (linesCount + 2);
				for (var l = 1; l <= linesCount; l++) {
					var lineY = -hh + stepY * l;
					var leftPt = rotate3D(-hw * 0.65, lineY, 0, rx, ry, rz);
					var rightPt = rotate3D(hw * 0.65, lineY, 0, rx, ry, rz);
					ctx.beginPath();
					ctx.moveTo(cx + leftPt.x, cy + leftPt.y);
					ctx.lineTo(cx + rightPt.x, cy + rightPt.y);
					ctx.stroke();
				}
			}

			ctx.restore();
		}

		// Draw Architectural Blueprint / Stationery Drafting Grid
		function drawDraftingGrid(time, mouseOffsetX, mouseOffsetY) {
			var gridSize = 64;
			var startX = (mouseOffsetX * 0.18) % gridSize;
			var startY = (mouseOffsetY * 0.18) % gridSize;

			ctx.save();
			ctx.fillStyle = 'rgba(124, 231, 250, 0.05)';
			ctx.strokeStyle = 'rgba(124, 231, 250, 0.065)';
			ctx.lineWidth = 0.7;

			for (var gx = startX - gridSize; gx < width + gridSize; gx += gridSize) {
				for (var gy = startY - gridSize; gy < height + gridSize; gy += gridSize) {
					// Ponto milimétrico do caderno
					ctx.fillRect(gx - 1, gy - 1, 2, 2);

					// Cruzeta técnica a cada 4 nós
					var ix = Math.floor(gx / gridSize);
					var iy = Math.floor(gy / gridSize);
					if ((ix + iy) % 4 === 0) {
						ctx.beginPath();
						ctx.moveTo(gx - 4, gy);
						ctx.lineTo(gx + 4, gy);
						ctx.moveTo(gx, gy - 4);
						ctx.lineTo(gx, gy + 4);
						ctx.stroke();
					}
				}
			}
			ctx.restore();
		}

		// Animation Loop
		var lastTime = performance.now();

		function render(time) {
			if (!isVisible) return;

			var dt = Math.min((time - lastTime) / 1000, 0.1);
			lastTime = time;

			// Smooth mouse lerp
			mouse.x += (mouse.targetX - mouse.x) * 0.04;
			mouse.y += (mouse.targetY - mouse.y) * 0.04;

			var mouseOffsetX = (mouse.x - width * 0.5);
			var mouseOffsetY = (mouse.y - height * 0.5);

			// Clear canvas
			ctx.clearRect(0, 0, width, height);

			// 1. Draw Volumetric Glowing Orbs
			for (var o = 0; o < orbs.length; o++) {
				var orb = orbs[o];
				var pulse = Math.sin(time * orb.pulseSpeed + orb.pulsePhase);
				var ox = width * orb.xRatio + pulse * 20;
				var oy = height * orb.yRatio + Math.cos(time * orb.pulseSpeed * 0.8) * 15;
				var currentR = orb.r * (1 + pulse * 0.08);

				var orbGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, currentR);
				orbGrad.addColorStop(0, orb.color);
				orbGrad.addColorStop(1, 'rgba(18, 21, 66, 0)');

				ctx.save();
				ctx.fillStyle = orbGrad;
				ctx.beginPath();
				ctx.arc(ox, oy, currentR, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			}

			// Interactive Mouse Cursor Spotlight
			if (mouse.active) {
				var spotGrad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 280);
				spotGrad.addColorStop(0, 'rgba(0, 210, 255, 0.08)');
				spotGrad.addColorStop(1, 'rgba(0, 210, 255, 0)');
				ctx.save();
				ctx.fillStyle = spotGrad;
				ctx.beginPath();
				ctx.arc(mouse.x, mouse.y, 280, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			}

			// 2. Draw Blueprint Grid
			drawDraftingGrid(time, mouseOffsetX, mouseOffsetY);

			// 3. Update & Draw Floating A4 Sheets
			for (var s = 0; s < sheets.length; s++) {
				var sheet = sheets[s];

				if (!prefersReducedMotion) {
					sheet.y += sheet.vy;
					sheet.x += sheet.vx + Math.sin(time * sheet.swaySpeed + sheet.swayOffset) * 0.25;
					sheet.rx += sheet.vrx;
					sheet.ry += sheet.vry;
					sheet.rz += sheet.vrz;

					// Wrap around boundaries smoothly
					if (sheet.y > height + sheet.h) {
						sheet.y = -sheet.h * 1.2;
						sheet.x = Math.random() * width;
					}
					if (sheet.x > width + sheet.w) sheet.x = -sheet.w;
					if (sheet.x < -sheet.w) sheet.x = width + sheet.w;
				}

				// Parallax offset based on depth
				var px = sheet.x + (mouseOffsetX * (sheet.zDepth * 0.03));
				var py = sheet.y + (mouseOffsetY * (sheet.zDepth * 0.03));

				drawSheet(px, py, sheet.w, sheet.h, sheet.rx, sheet.ry, sheet.rz, sheet.hasFold, sheet.linesCount, sheet.opacity);
			}

			// 4. Update & Draw Floating Paperclips
			for (var c = 0; c < clips.length; c++) {
				var clip = clips[c];

				if (!prefersReducedMotion) {
					clip.y += clip.vy;
					clip.x += clip.vx;
					clip.rx += clip.vrx;
					clip.ry += clip.vry;
					clip.rz += clip.vrz;

					if (clip.y > height + 40) {
						clip.y = -40;
						clip.x = Math.random() * width;
					}
					if (clip.x > width + 40) clip.x = -40;
					if (clip.x < -40) clip.x = width + 40;
				}

				var cpx = clip.x + (mouseOffsetX * (clip.zDepth * 0.04));
				var cpy = clip.y + (mouseOffsetY * (clip.zDepth * 0.04));

				drawPaperclip(cpx, cpy, clip.size, clip.rx, clip.ry, clip.rz, clip.opacity);
			}

			// 5. Update & Draw Micro-specks (partículas finas de papel)
			ctx.save();
			for (var k = 0; k < specks.length; k++) {
				var speck = specks[k];
				if (!prefersReducedMotion) {
					speck.y += speck.vy;
					speck.x += speck.vx;
					if (speck.y < -10) {
						speck.y = height + 10;
						speck.x = Math.random() * width;
					}
				}
				var alpha = speck.opacity * (0.6 + 0.4 * Math.sin(time * 0.002 + speck.pulse));
				ctx.fillStyle = 'rgba(124, 231, 250, ' + alpha + ')';
				ctx.beginPath();
				ctx.arc(speck.x, speck.y, speck.r, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.restore();

			animFrameId = requestAnimationFrame(render);
		}

		// Pause animation when hero is off-screen (Economia de CPU/Bateria)
		if ('IntersectionObserver' in window) {
			var observer = new IntersectionObserver(function (entries) {
				entries.forEach(function (entry) {
					if (entry.isIntersecting) {
						if (!isVisible) {
							isVisible = true;
							lastTime = performance.now();
							animFrameId = requestAnimationFrame(render);
						}
					} else {
						isVisible = false;
						if (animFrameId) cancelAnimationFrame(animFrameId);
					}
				});
			}, { threshold: 0.05 });
			observer.observe(container);
		}

		animFrameId = requestAnimationFrame(render);
	}

	function initHeroCanvas() {
		// 1. Initialize explicit canvas on homepage carousel if present
		var mainCanvas = document.getElementById('heroBgCanvas');
		if (mainCanvas && mainCanvas.parentElement) {
			mountCanvasOnContainer(mainCanvas, mainCanvas.parentElement);
		}

		// 2. Automatically inject and run background animation on standalone inner-page .hero banners
		var standaloneHeroes = document.querySelectorAll('.hero');
		standaloneHeroes.forEach(function (heroEl) {
			if (heroEl.closest('.hero-carousel')) return; // Already handled by carousel canvas
			if (heroEl.querySelector('.hero-bg-canvas')) return;

			var canvas = document.createElement('canvas');
			canvas.className = 'hero-bg-canvas';
			canvas.setAttribute('aria-hidden', 'true');
			heroEl.insertBefore(canvas, heroEl.firstChild);
			mountCanvasOnContainer(canvas, heroEl);
		});
	}

	// Document Ready
	document.addEventListener('DOMContentLoaded', function () {
		updateQuoteBadges();
		renderQuoteDrawer();
		initHeroCanvas();

		// Add drawer toggle event on cart nav links
		var cartLinks = document.querySelectorAll('a[href="cart.html"], .open-cart-drawer');
		cartLinks.forEach(function (link) {
			link.addEventListener('click', function (e) {
				if (!window.location.pathname.endsWith('cart.html') && !window.location.pathname.endsWith('checkout.html')) {
					e.preventDefault();
					openQuoteDrawer();
				}
			});
		});
	});

})();
