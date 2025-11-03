
        let products = [];
        let productId = 0;

        // Função para mostrar notificações
        function showNotification(message, type = 'warning') {
            const container = document.getElementById('notificationContainer');
            
            // Definir ícone baseado no tipo
            let icon = 'fa-exclamation-triangle';
            if (type === 'success') icon = 'fa-check-circle';
            if (type === 'danger') icon = 'fa-times-circle';
            if (type === 'info') icon = 'fa-info-circle';
            
            const notification = document.createElement('div');
            notification.className = `notification is-${type} is-light`;
            notification.innerHTML = `
                <button class="delete" onclick="this.parentElement.remove()"></button>
                <strong><i class="fas ${icon}"></i> ${message}</strong>
            `;
            
            container.appendChild(notification);
            
            // Auto-remover após 5 segundos
            setTimeout(() => {
                notification.style.transition = 'opacity 0.5s';
                notification.style.opacity = '0';
                setTimeout(() => notification.remove(), 500);
            }, 5000);
            
            // Scroll para o topo do formulário
            notification.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        // Verificar se produto já existe
        function isDuplicateProduct(descricao, codigo) {
            return products.some(p => {
                // Verifica se a descrição é igual (case insensitive)
                const sameDescription = p.descricao.toLowerCase().trim() === descricao.toLowerCase().trim();
                
                // Se código foi fornecido, verifica se código é igual e não vazio
                const sameCode = codigo && p.codigo && p.codigo.toLowerCase().trim() === codigo.toLowerCase().trim();
                
                return sameDescription || sameCode;
            });
        }

        // Adicionar produto
        document.getElementById('productForm').addEventListener('submit', function(e) {
            e.preventDefault();

            const codigo = document.getElementById('codigo').value.trim();
            const descricao = document.getElementById('descricao').value.trim();
            const preco = parseFloat(document.getElementById('preco').value) || 0;
            const quantidade = parseFloat(document.getElementById('quantidade').value) || 1;
            const unidade = document.getElementById('unidade').value;

            if (!descricao) {
                showNotification('Por favor, preencha a descrição do produto!', 'danger');
                return;
            }

            // Verificar se o produto já existe
            if (isDuplicateProduct(descricao, codigo)) {
                let message = `Produto "${descricao}" já está no pedido!`;
                if (codigo) {
                    message = `Produto com código "${codigo}" ou descrição "${descricao}" já está no pedido!`;
                }
                showNotification(message, 'warning');
                return;
            }

            const product = {
                id: productId++,
                codigo: codigo,
                descricao: descricao,
                preco: preco,
                quantidade: quantidade,
                unidade: unidade,
                subtotal: preco * quantidade
            };

            products.push(product);
            updateProductList();
            this.reset();
            document.getElementById('quantidade').value = 1;
            document.getElementById('unidade').value = 'Un';
            
            // Mostrar notificação de sucesso
            showNotification(`Produto "${descricao}" adicionado com sucesso!`, 'success');
        });

        // Atualizar lista de produtos
        function updateProductList() {
            const productList = document.getElementById('productList');
            const emptyState = document.getElementById('emptyState');
            const totalSection = document.getElementById('totalSection');
            const whatsappSection = document.getElementById('whatsappSection');
            const itemCount = document.getElementById('itemCount');

            itemCount.textContent = products.length;

            if (products.length === 0) {
                productList.innerHTML = '';
                emptyState.style.display = 'block';
                totalSection.style.display = 'none';
                whatsappSection.style.display = 'none';
                return;
            }

            emptyState.style.display = 'none';
            totalSection.style.display = 'block';
            whatsappSection.style.display = 'block';

            let html = '';
            let total = 0;

            products.forEach(product => {
                total += product.subtotal;
                html += `
                    <div class="product-item">
                        <div class="columns is-mobile">
                            <div class="column">
                                <div class="mb-2">
                                    ${product.codigo ? `<span class="tag is-info is-light mr-2">${product.codigo}</span>` : ''}
                                    <strong class="is-size-6">${product.descricao}</strong>
                                </div>
                                <div class="is-size-7">
                                    <div class="mb-1">
                                        <span class="icon-text">
                                            <span class="icon has-text-info">
                                                <i class="fas fa-layer-group"></i>
                                            </span>
                                            <span><strong>Quantidade:</strong> ${product.quantidade} ${product.unidade}</span>
                                        </span>
                                    </div>
                                    ${product.preco > 0 ? `
                                    <div class="mb-1">
                                        <span class="icon-text">
                                            <span class="icon has-text-success">
                                                <i class="fas fa-dollar-sign"></i>
                                            </span>
                                            <span><strong>Preço Unitário:</strong> R$ ${product.preco.toFixed(2)}</span>
                                        </span>
                                    </div>
                                    <div>
                                        <span class="icon-text">
                                            <span class="icon has-text-primary">
                                                <i class="fas fa-calculator"></i>
                                            </span>
                                            <span><strong>Subtotal:</strong> R$ ${product.subtotal.toFixed(2)}</span>
                                        </span>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                            <div class="column is-narrow">
                                <div class="buttons is-right">
                                    <button class="button is-warning is-light is-small" onclick="editProduct(${product.id})" title="Editar">
                                        <span class="icon is-small">
                                            <i class="fas fa-edit"></i>
                                        </span>
                                    </button>
                                    <button class="button is-danger is-light is-small" onclick="removeProduct(${product.id})" title="Remover">
                                        <span class="icon is-small">
                                            <i class="fas fa-trash"></i>
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            productList.innerHTML = html;
            document.getElementById('totalPrice').textContent = total.toFixed(2);
        }

        // Editar produto
        function editProduct(id) {
            const product = products.find(p => p.id === id);
            if (!product) return;

            // Preencher o formulário com os dados do produto
            document.getElementById('codigo').value = product.codigo;
            document.getElementById('descricao').value = product.descricao;
            document.getElementById('preco').value = product.preco > 0 ? product.preco : '';
            document.getElementById('quantidade').value = product.quantidade;
            document.getElementById('unidade').value = product.unidade;

            // Remover o produto da lista
            removeProduct(id);

            // Scroll para o formulário
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Focar no campo de descrição
            setTimeout(() => {
                document.getElementById('descricao').focus();
            }, 300);
        }

        // Remover produto
        function removeProduct(id) {
            products = products.filter(p => p.id !== id);
            updateProductList();
        }

        // Importar arquivo
        function importFile(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            const fileName = file.name.toLowerCase();

            reader.onload = function(e) {
                try {
                    if (fileName.endsWith('.csv')) {
                        importCSV(e.target.result);
                    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
                        importExcel(e.target.result);
                    }
                } catch (error) {
                    showNotification('Erro ao importar arquivo: ' + error.message, 'danger');
                }
            };

            if (fileName.endsWith('.csv')) {
                reader.readAsText(file);
            } else {
                reader.readAsBinaryString(file);
            }
        }

        // Importar CSV
        function importCSV(csvText) {
            const lines = csvText.split('\n');
            let importedCount = 0;
            let duplicateCount = 0;

            // Pular cabeçalho (primeira linha)
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                const columns = line.split(/[,;]/);
                if (columns.length < 3) continue;

                const codigo = columns[0]?.trim() || '';
                const descricao = columns[1]?.trim() || '';
                const preco = parseFloat(columns[2]?.replace(',', '.')) || 0;
                const quantidade = parseFloat(columns[3]?.replace(',', '.')) || 1;
                const unidade = columns[4]?.trim() || 'Un';

                if (descricao) {
                    // Verificar duplicados
                    if (isDuplicateProduct(descricao, codigo)) {
                        duplicateCount++;
                        continue;
                    }

                    products.push({
                        id: productId++,
                        codigo: codigo,
                        descricao: descricao,
                        preco: preco,
                        quantidade: quantidade,
                        unidade: unidade,
                        subtotal: preco * quantidade
                    });
                    importedCount++;
                }
            }

            updateProductList();
            
            let message = `${importedCount} produto(s) importado(s) com sucesso!`;
            if (duplicateCount > 0) {
                message += ` (${duplicateCount} produto(s) duplicado(s) foram ignorados)`;
            }
            showNotification(message, importedCount > 0 ? 'success' : 'warning');
        }

        // Importar Excel
        function importExcel(data) {
            const workbook = XLSX.read(data, { type: 'binary' });
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
            let importedCount = 0;
            let duplicateCount = 0;

            // Pular cabeçalho (primeira linha)
            for (let i = 1; i < rows.length; i++) {
                const row = rows[i];
                if (!row || row.length < 2) continue;

                const codigo = row[0]?.toString().trim() || '';
                const descricao = row[1]?.toString().trim() || '';
                const preco = parseFloat(row[2]) || 0;
                const quantidade = parseFloat(row[3]) || 1;
                const unidade = row[4]?.toString().trim() || 'Un';

                if (descricao) {
                    // Verificar duplicados
                    if (isDuplicateProduct(descricao, codigo)) {
                        duplicateCount++;
                        continue;
                    }

                    products.push({
                        id: productId++,
                        codigo: codigo,
                        descricao: descricao,
                        preco: preco,
                        quantidade: quantidade,
                        unidade: unidade,
                        subtotal: preco * quantidade
                    });
                    importedCount++;
                }
            }

            updateProductList();
            
            let message = `${importedCount} produto(s) importado(s) com sucesso!`;
            if (duplicateCount > 0) {
                message += ` (${duplicateCount} produto(s) duplicado(s) foram ignorados)`;
            }
            showNotification(message, importedCount > 0 ? 'success' : 'warning');
        }

        // Exportar para Excel
        function exportToExcel() {
            if (products.length === 0) {
                showNotification('Adicione produtos antes de exportar!', 'warning');
                return;
            }

            const data = [
                ['Código', 'Descrição', 'Preço', 'Quantidade', 'Unidade', 'Subtotal']
            ];

            products.forEach(product => {
                data.push([
                    product.codigo || '',
                    product.descricao,
                    product.preco,
                    product.quantidade,
                    product.unidade,
                    product.subtotal
                ]);
            });

            // Adicionar linha de total
            const total = products.reduce((sum, p) => sum + p.subtotal, 0);
            data.push(['', '', '', '', 'TOTAL:', total]);

            const ws = XLSX.utils.aoa_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Pedido');

            const date = new Date().toISOString().split('T')[0];
            XLSX.writeFile(wb, `pedido_${date}.xlsx`);
            
            showNotification('Arquivo Excel exportado com sucesso!', 'success');
        }

        // Exportar para CSV
        function exportToCSV() {
            if (products.length === 0) {
                showNotification('Adicione produtos antes de exportar!', 'warning');
                return;
            }

            let csv = 'Código,Descrição,Preço,Quantidade,Unidade,Subtotal\n';

            products.forEach(product => {
                csv += `"${product.codigo}","${product.descricao}",${product.preco},${product.quantidade},"${product.unidade}",${product.subtotal}\n`;
            });

            // Adicionar linha de total
            const total = products.reduce((sum, p) => sum + p.subtotal, 0);
            csv += `"","","","","TOTAL:",${total}\n`;

            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const date = new Date().toISOString().split('T')[0];
            link.href = URL.createObjectURL(blob);
            link.download = `pedido_${date}.csv`;
            link.click();
            
            showNotification('Arquivo CSV exportado com sucesso!', 'success');
        }

        // Exportar para PDF
        function exportToPDF() {
            if (products.length === 0) {
                showNotification('Adicione produtos antes de exportar!', 'warning');
                return;
            }

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Título
            doc.setFontSize(18);
            doc.text('Pedido WhatsApp', 105, 20, { align: 'center' });
            
            doc.setFontSize(10);
            const date = new Date().toLocaleDateString('pt-BR');
            doc.text(`Data: ${date}`, 105, 28, { align: 'center' });

            // Tabela de produtos
            const tableData = products.map((product, index) => [
                index + 1,
                product.codigo || '-',
                product.descricao,
                `${product.quantidade} ${product.unidade}`,
                product.preco > 0 ? `R$ ${product.preco.toFixed(2)}` : '-',
                product.preco > 0 ? `R$ ${product.subtotal.toFixed(2)}` : '-'
            ]);

            doc.autoTable({
                startY: 35,
                head: [['#', 'Código', 'Descrição', 'Quantidade', 'Preço Unit.', 'Subtotal']],
                body: tableData,
                theme: 'grid',
                headStyles: { fillColor: [37, 211, 102] },
                styles: { fontSize: 9 },
                columnStyles: {
                    0: { cellWidth: 10 },
                    1: { cellWidth: 25 },
                    2: { cellWidth: 60 },
                    3: { cellWidth: 30 },
                    4: { cellWidth: 30 },
                    5: { cellWidth: 30 }
                }
            });

            // Total
            const total = products.reduce((sum, p) => sum + p.subtotal, 0);
            if (total > 0) {
                const finalY = doc.lastAutoTable.finalY + 10;
                doc.setFontSize(14);
                doc.setFont(undefined, 'bold');
                doc.text(`TOTAL: R$ ${total.toFixed(2)}`, 200, finalY, { align: 'right' });
            }

            // Salvar
            const dateStr = new Date().toISOString().split('T')[0];
            doc.save(`pedido_${dateStr}.pdf`);
            
            showNotification('Arquivo PDF exportado com sucesso!', 'success');
        }

        // Enviar pelo WhatsApp
        function sendWhatsApp() {
            if (products.length === 0) {
                showNotification('Adicione pelo menos um produto ao pedido!', 'warning');
                return;
            }

            let message = '*🛒 NOVO PEDIDO*\n\n';
            message += '━━━━━━━━━━━━━━━━━━━━\n\n';

            products.forEach((product, index) => {
                message += `*${index + 1}. ${product.descricao}*\n`;
                if (product.codigo) {
                    message += `📦 *Código:* ${product.codigo}\n`;
                }
                message += `📊 *Quantidade:* ${product.quantidade} ${product.unidade}\n`;
                if (product.preco > 0) {
                    message += `💰 *Preço Unitário:* R$ ${product.preco.toFixed(2)}\n`;
                    message += `💵 *Subtotal:* R$ ${product.subtotal.toFixed(2)}\n`;
                }
                message += '\n';
            });

            const total = products.reduce((sum, p) => sum + p.subtotal, 0);
            if (total > 0) {
                message += '━━━━━━━━━━━━━━━━━━━━\n';
                message += `*💰 TOTAL: R$ ${total.toFixed(2)}*\n`;
            }

            message += '\n_Pedido gerado automaticamente_';

            const encodedMessage = encodeURIComponent(message);
            
            // Tenta abrir o WhatsApp app primeiro (mobile)
            const whatsappApp = `whatsapp://send?text=${encodedMessage}`;
            const whatsappWeb = `https://web.whatsapp.com/send?text=${encodedMessage}`;
            const whatsappAPI = `https://api.whatsapp.com/send?text=${encodedMessage}`;
            
            // Detecta se é mobile ou desktop
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            
            if (isMobile) {
                // No mobile, tenta abrir o app do WhatsApp
                window.location.href = whatsappApp;
                
                // Fallback para API do WhatsApp se o app não abrir
                setTimeout(() => {
                    window.open(whatsappAPI, '_blank');
                }, 1000);
            } else {
                // No desktop, abre o WhatsApp Web ou API
                window.open(whatsappAPI, '_blank');
            }
        }

        // Inicializar
        updateProductList();
    