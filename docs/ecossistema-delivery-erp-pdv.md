# O ecossistema Delivery, ERP e PDV, detalhado

Reescrita da Akane do que Bruno definiu em áudio em 2026-12-31, com as palavras dela, sem inventar regra nova. Cinco aplicativos fora o backend centralizado. Regra de negócio é a lei do negócio, quem pode fazer o quê e em que condição, valendo mesmo no papel. Junto dela fica a sessão interna do ecossistema: para que serve cada tela, quem usa, quem é dono de cada dado e como os aplicativos se integram. Os cinco lidam com os mesmos dados e as mesmas informações, mas cada um tem um processo diferente, e é essa diferença que precisa ficar preservada.

## ERP: a retaguarda, dono da bola

Quem usa o ERP é o restaurante, a empresa, nunca o cliente final. Ele é a retaguarda e o dono daquilo tudo: dono das vendas, dono dos clientes e dono do conteúdo. Tudo que o sistema de ERP já tem continua existindo; a integração não apaga a retaguarda, ela passa a mandar nos outros aplicativos.

Ser dono da venda significa poder desfazer uma venda, cancelar o que precisar, ressarcir o cliente e fazer devolução. A venda lançada no caixa ou pedida pelo aplicativo não fica órfã num aplicativo só: ela mora no ERP, onde pode ser corrigida com registro.

No ERP se cadastra tudo o que a loja vende. Todo o cardápio entra ali, e não só prato: se no presencial vende cigarro, cadastra a marca de cigarro; cadastra garrafa de água, bala, e até o adicional de copo com gelo e limão, se isso é cobrado. Cada coisinha vendável tem cadastro, porque é esse cadastro que alimenta o caixa, o cardápio online e o estoque.

Para cada item existe a opção de habilitar ou não para o delivery. Habilitando, aparece o preço do delivery, que normalmente é mais caro que o do presencial. Dá para configurar um padrão, por exemplo delivery sempre dez, quinze ou vinte por cento mais caro, e o sistema aplica esse padrão sozinho. E dá para personalizar item a item com valor específico, inclusive para fazer desconto no delivery quando a loja quiser. Preço da loja física e preço online moram no mesmo cadastro, lado a lado, sem duplicar produto.

Também é no ERP que se define o formato da loja: se ela tem delivery, se ela tem físico, ou se ela é os dois. Tem loja só delivery, tem loja só física e tem loja com os dois canais, e isso é definição da retaguarda, não de cada aplicativo por conta própria.

O ERP fica guardadinho. Precisou mudar preço, muda no ERP. Precisou cadastrar, cadastra no ERP. Os outros aplicativos consomem o que a retaguarda definiu.

## PDV: somente lançamento de venda no local

Quem usa o PDV também é o restaurante, na mão do funcionário. O PDV não é aplicativo de pedido, é caixa: serve para lançar a venda no local, e somente isso. Não precisa de aprovação, não precisa de etapa bonitinha de preparando, não precisa de saiu para entrega, porque a venda já aconteceu ali, na frente do funcionário.

A lógica é a do atendimento presencial. A mesa diz o que quer, o funcionário abre o celular, o tablet ou o computador e lança. Se o cliente pede algo que o restaurante não está tendo, o próprio funcionário informa na hora e simplesmente não lança no PDV, porque ele já sabe que aquilo não tem. Se ele lançar e depois a pessoa que vai cozinhar avisar que não tem, ele volta, pede desculpa e cancela o item. O problema é dele, literalmente, porque quem opera o PDV é funcionário da casa e a conferência humana já aconteceu no balcão. Por isso não existe confirmação: confirmação é para quem pede de longe, sem funcionário no meio.

Ainda falta implementar no PDV o sistema de comanda, e ele é necessário. A comanda é o consumo aberto da mesa: lança item a item conforme a mesa pede, e quando a comanda fecha, significa que o dono realmente vendeu. Antes do fechamento é consumo em aberto; depois, é venda.

No fechamento, o funcionário gera a notinha com todos os itens, tudo bonitinho, para a pessoa pagar, e lança como foi pago: cartão, dinheiro, Pix, ou dividido, registrando quanto ficou em cada parte. O que foi pago no Pix fica registrado como Pix, o que foi no cartão como cartão, o que foi em dinheiro como dinheiro. O PDV faz os lançamentos e a venda vai morar no ERP, que é o dono dela.

Resumindo o PDV: venda no local, lançada por funcionário, sem aprovação, com comanda, com pagamento registrado por forma. Nada de etapa de delivery aqui dentro.

## Aplicativo do cliente final: quem pede é o cliente

Com o delivery entra uma camada nova, o site e o aplicativo do cliente final. Aqui quem usa é o cliente, e é ele quem faz o pedido. Ele vê todo o cardápio de delivery, monta os adicionais ele mesmo, seleciona o que quer, coloca o endereço dele, faz o pagamento e faz o pedido, numa interface própria dele. Não é mais o funcionário montando o pedido pelo cliente, como no presencial.

Só que pagar não encerra a história. Por mais que o cliente já tenha pago, o pedido ainda precisa chegar ao restaurante por outro aplicativo, para o restaurante aprovar ou não. Se o restaurante não aprovar, se não aceitar o pedido, o dinheiro da pessoa é devolvido automaticamente, tudo bonitinho, e aquela operação é desfeita. O pagamento do cliente é uma reserva condicionada à aceitação da loja, não uma venda fechada por conta própria.

## Aplicativo do restaurante: aprovar, preparar e chamar o entregador

O aplicativo do restaurante não é o ERP, e essa diferença é o coração da bagunça que a integração precisa resolver. O ERP é retaguarda guardada; o aplicativo do restaurante é a operação do delivery acontecendo agora.

Nele aparece que alguém fez um pedido. A pessoa da loja clica, vê o que é o pedido, para onde é o pedido, quem fez o pedido, se aquela pessoa já pediu antes, com histórico e esse tipo de detalhe, para então aceitar ou não. Aceitou, faz bonitinho, prepara. Quando estiver pronto, marca no botão de que é para o entregador vir. Porque dessa vez tem entrega: não é pegar e servir para a mesa, como no presencial, é despachar para a rua.

O aplicativo do restaurante também tem a parte do cardápio, mas somente o cardápio do delivery. Ali a loja consegue mexer no que está à venda online. Se esqueceu de colocar um item como parte do cardápio do delivery, vai no ERP, na retaguarda, acha o item na busca, ou cadastra se ainda não existir, e joga para o delivery. E se quiser cadastrar diretamente pelo delivery, pode cadastrar. Se ao cadastrar pelo delivery aquele item já existir cadastrado no ERP, o sistema mostra a correspondência, um match, para unificar os dois e habilitar a função naquele cadastro que já existia, em vez de criar produto duplicado. A integração tem que ser o mais amarrada possível, para funcionar para todo mundo sem cadastro gêmeo.

## Aplicativo do entregador: empresa, mapa e código de coleta

O entregador entra como empresa: precisa de CNPJ, se cadastra como empresa e recebe dinheiro pelas entregas. Não é pessoa física solta no sistema, é um negócio prestando o serviço de entrega.

No aplicativo dele tem o mapa, com a localização dos restaurantes da rede que usam o sistema, mesmo que ainda não tenha pedido nenhum aceito. Isso permite ele se adiantar e já ir para perto de um restaurante da rede, se quiser, antes de aparecer corrida.

Quando aparece um pedido, abre no mapa a localização dele até o restaurante, com uma rota de uma cor, e a localização do restaurante até a casa do cliente, com outra cor. Junto aparecem o valor total, o tempo total previsto de deslocamento, a quilometragem total e quanto ele vai receber. E a regra do recebimento é clara: ele recebe de acordo com a distância do restaurante até o cliente, não de onde ele está até o restaurante. O trecho até a loja é deslocamento dele; o trecho pago é o da entrega.

Com todas essas informações na tela, ele aceita ou não. Aceitando, segue na interface do mapa, bonitinho, até onde precisa chegar. No restaurante, ele informa o código da entrega, o código que ele tem que apresentar para poder receber aquilo, recebe a entrega, pega o pedido e segue rumo ao cliente. Cada etapa desse processo precisa ser preservada no aplicativo dele, do mapa ao código.

## Como tudo se integra

Os cinco aplicativos lidam com os mesmos dados, mas com processos diferentes. O ERP é dono do conteúdo, do cadastro, do preço dos dois canais, do formato da loja e da venda, com poder de cancelar, desfazer, ressarcir e devolver. O PDV lança a venda local com comanda e pagamento por forma, sem aprovação, porque funcionário já conferiu. O cliente monta, paga e pede, mas a venda só se confirma com a aprovação do restaurante, e a recusa devolve o dinheiro e desfaz a operação. O aplicativo do restaurante recebe, avalia com histórico, aceita, prepara, chama o entregador e cuida do cardápio de delivery sem duplicar cadastro, com match para o ERP. O entregador, empresa com CNPJ, vê mapa e rotas, decide com valor, tempo e quilometragem na tela, recebe pelo trecho restaurante até cliente, coleta informando o código e entrega.

Integrar, então, não é juntar tela em cima de tela. É definir dono para cada dado e processo para cada aplicativo, para o pedido não aparecer duplicado, o cardápio não existir em dois lugares e a venda ter um dono só: o ERP.
