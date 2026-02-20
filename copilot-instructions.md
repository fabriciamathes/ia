# GitHub Copilot Instructions for demo-intelligent-tests-cypress

## Objetivo

Este arquivo orienta o uso do GitHub Copilot e assistentes automatizados para gerar, manter e melhorar testes automatizados E2E, UI e de serviços (API) com Cypress neste repositório.

## Contexto do projeto

- Projeto: demo-intelligent-tests-cypress
- Propósito: servir como template/demo para testes automatizados, integrando Cypress e Copilot para acelerar escrita e manutenção.
- Linguagem: JavaScript (ESM, import/export), com expansão futura para TypeScript.
- Ferramentas: Cypress (15+), Mocha, Node.js LTS, npm/yarn, GitHub Actions (CI).

## Estrutura de Camadas de Testes

1. **Testes de Interface (UI)**
    - Localização: `cypress/e2e/ui/`
    - Foco: validação de fluxos, elementos visuais, acessibilidade, usabilidade.
    - Práticas: usar seletores estáveis (`data-testid`, `data-cy`), asserts de acessibilidade (`alt`, `aria-*`), isolamento de testes, comandos customizados para login/setup.

## Boas Práticas Gerais

- **Agnosticidade**: Escreva cenários de teste que possam ser adaptados para diferentes ambientes, URLs e dados.
- **Dados Sintéticos**: Utilize massa de dados fake/sintética em fixtures, evitando dependência de dados reais ou sensíveis.
- **ESM**: Utilize import/export padrão ESM em todos os arquivos JavaScript.
- **Isolamento**: Limpe o estado entre testes, evite dependências entre casos.
- **Comandos Customizados**: Centralize ações repetitivas em `cypress/support/commands.js`.
- **Configuração**: Use `cypress.config.js` para parametrizar URLs, variáveis de ambiente, e plugins.
- **Acessibilidade**: Sempre que possível, valide atributos de acessibilidade.
- **Estrutura**:
	cypress/
	├── e2e/
	│		├── ui/
	│		│	├── contexto copiar.cy.js 
	│		│	├── contexto editar.cy.js 
	├── fixtures/
	│		├── fixtures/constants
	├── fixtures/constants/mensagens
	│		├── constants/
	│		│	├── titulos.js 
	├── environment/0
	├── support/
	├── pages/
	│		├── step-home/
	│		│	├── HomePages.js
	│		├── step-identificacao/
	│		│	├── Identificacao.js
	├── map-web-localizadores/
	│		├── MapWebLocalizadores.js
	├── cypress.config.js
	├── package.json
	
## Boas Práticas de Taxonomia de Testes

- **Testes Funcionais**: Validam se funcionalidades específicas do sistema atendem aos requisitos, como login, cadastro, navegação e respostas de API.
- **Testes de Integração**: Garantem que diferentes módulos ou sistemas (ex: frontend e backend) funcionam corretamente juntos. Use mocks ou dados sintéticos para isolar dependências externas.
- **Testes de Regressão**: Devem ser automatizados para garantir que novas alterações não quebrem funcionalidades existentes. Mantenha uma suíte de testes abrangente e atualizada.
- **Testes de Aceitação**: Simulam o uso real do sistema por usuários finais, validando fluxos completos e critérios de aceite. Utilize descrições claras e cenários baseados em histórias de usuário.
- **Testes Negativos**: Inclua cenários que validam o comportamento do sistema diante de dados inválidos, ações inesperadas ou erros, garantindo robustez e segurança.
- **Testes Exploratórios**: Incentive a criação de casos que busquem comportamentos não previstos, aumentando a cobertura e identificando possíveis falhas.

> **Nota:** O Cypress não é indicado para testes não funcionais como desempenho, segurança ou carga. Para esses tipos, utilize ferramentas especializadas (ex: JMeter, Lighthouse, OWASP ZAP). No Cypress, recomenda-se apenas incluir asserts básicos de acessibilidade e usabilidade.

Adote sempre nomenclatura clara nos arquivos e casos de teste, facilitando identificação do objetivo e camada do teste. Separe os testes por tipo e camada na estrutura do projeto para melhor organização e manutenção.

## Estilo de Código

- JavaScript (ESM, import/export).
- ESLint: sem `var`, preferir `const`/`let`, indentação de 2 espaços, ponto e vírgula.
- Testes pequenos, focados, com padrão arrange-act-assert.
- Descrições de testes claras em português.

## CI / GitHub Actions

- Workflow básico em `.github/workflows/ci.yml`:
    - Instala dependências
    - Executa testes Cypress em modo headless
    - Suporte a múltiplas versões de Node.js e ambientes

## Documentação

- README deve conter comandos para rodar localmente e na CI, instruções para configuração de ambiente e exemplos de execução.

## Versionamento e Compatibilidade

- Recomenda-se Node.js LTS atual.
- Cypress 14+ (ESM nativo, melhores práticas de arquitetura).
- Mocha como test runner padrão.

## Interação com o Desenvolvedor

- Pergunte quando informações forem ambíguas (rotas, seletores, dados, comportamento esperado).
- Sugira melhorias de seletores e acessibilidade quando necessário.

### Exemplos de Prompts para Copilot

- "Gerar um teste Cypress em JavaScript que verifica o fluxo de login com dados sintéticos usando fixture `users.json`."
- "Adicionar comando customizado `cy.login()` para login via UI e aguardar dashboard."
- "Criar workflow de GitHub Actions para executar `npm ci` e `npx cypress run` em Ubuntu."

## Padrão de arquitetura
Utilizar Page Object Model (POM) para criar métodos que correspondem a ações que podem ser realizadas na página. 
1. POM + Fluent Interface

## Estrutura Obrigatória de Teste
Todo teste .cy deve seguir o padrão:
1. Uma responsabilidade por it
2. Nome deve começar com verbo no infinitivo
3. Deve conter ID de rastreabilidade (PRF-Txxx)
4. Deve conter tag

### Exemplode Código 'nome caso de teste com ID'
```javascript
   it('PRF-T123: deve realizar login com sucesso', { tags: '@login' }, () => {
		// Arrange
		
		// Act
		
		// Assert
   });

```

Utilizar estilo de codificação Fluent Interface para as class contidas na pasta `cypress/pages/`
1. Implemente a classe da página utilizando o padrão Fluent Interface, onde cada método retorna a própria instância da classe para permitir encadeamento de chamadas.
### Exemplos de Código
```javascript
	// cypress/pages-fluent-interface/commons-page/CommonsPages.js
	/// <reference types="cypress" />
	
	import {webLocalizadores} from "../../map-web-localizadores/MapWebLocalizadores";
	
	class ExemploPages {
	
		selecionarOrigemLegado(){
			webLocalizadores.selecionarOrigemConfiguracaoPrecoLegado()
				.click();
			return this;
		}
	}
	
	export default new ExemploPages();
``` 

##Seletores 
Devem estar definos na pasta `cypress/map-web-localizadores/`
1. Obrigatório:
	data-testid
	data-cy
2.Proibido:
	XPath frágil
3. Texto como único seletor
4. Se não existir seletor estável, o modelo deve sugerir adicionar um.
### Exemplos de Código
```javascript

```

### Exemplo de Fixture
```json
// cypress/fixtures/users.json
{
  "valido": {
    "email": "usuario@teste.com",
    "senha": "123456"
  },
  "invalido": {
    "email": "fake@teste.com",
    "senha": "errada"
  }
}
```

## Como utilizar tags em testes Cypress

Para executar testes por tags, utilize o plugin [cypress-grep](https://github.com/cypress-io/cypress-grep):
1. Instale com: `npm install --save-dev cypress-grep`
2. Adicione `require('cypress-grep')()` no topo do seu arquivo de suporte (`cypress/support/e2e.js` ou equivalente).
3. Adicione tags diretamente na suit de testes, por exemplo:
   `describe('Funcionalidade de Login @funcional', () => {});`
3. Adicione tags diretamente na descrição do teste, por exemplo:
   ` it('PRF-Txxx: deve realizar login na pagina de menu da precificação', {tags: '@login' }, () => { ... })`
4. Execute por tag: `npx cypress run --env grepTags=@login`

---

**Revisão ISTQB & Cypress Ambassador:**  
Este template segue boas práticas de separação de camadas, uso de dados sintéticos, agnosticidade de ambiente, ESM, e recomendações oficiais do Cypress 15+ e Mocha. Adote sempre abordagem modular, reutilizável e focada em qualidade, cobertura e manutenção dos testes. Expansão futura para TypeScript e Cucumber recomendada para cenários avançados.
