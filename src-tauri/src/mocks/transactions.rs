/// Mock transaction data for development
/// Returns lazy-initialized Vec of transaction data tuples
pub fn get_mock_transactions() -> Vec<MockTransaction> {
    vec![
        MockTransaction {
            description: "Mercado - Compras do mês",
            amount_cents: 125000,
            transaction_type: "expense",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("debit"),
            transaction_date: "2026-03-21",
            status: Some("confirmed"),
            notes: Some("Supermercado Extra"),
        },
        MockTransaction {
            description: "Salário - Março",
            amount_cents: 850000,
            transaction_type: "income",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("transfer"),
            transaction_date: "2026-03-05",
            status: Some("confirmed"),
            notes: Some("Salário mensal"),
        },
        MockTransaction {
            description: "Restaurante - Almoço",
            amount_cents: 6500,
            transaction_type: "expense",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("credit"),
            transaction_date: "2026-03-20",
            status: Some("pending"),
            notes: Some("Restaurante japones"),
        },
        MockTransaction {
            description: "Transferência para poupança",
            amount_cents: 200000,
            transaction_type: "transfer",
            payer_id: 1,
            payee_id: Some(1),
            payment_method: Some("transfer"),
            transaction_date: "2026-03-15",
            status: Some("confirmed"),
            notes: Some("Economia"),
        },
        MockTransaction {
            description: "Netflix - Assinatura",
            amount_cents: 4500,
            transaction_type: "expense",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("debit"),
            transaction_date: "2026-03-10",
            status: Some("confirmed"),
            notes: Some("Mensalidade Netflix"),
        },
        MockTransaction {
            description: "Uber - Viagem",
            amount_cents: 3500,
            transaction_type: "expense",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("credit"),
            transaction_date: "2026-03-19",
            status: Some("confirmed"),
            notes: Some("Corrida ate o centro"),
        },
        MockTransaction {
            description: "Gasolina - Carro",
            amount_cents: 22000,
            transaction_type: "expense",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("debit"),
            transaction_date: "2026-03-18",
            status: Some("pending"),
            notes: Some("Posto Ipiranga"),
        },
        MockTransaction {
            description: "Receita - Freelance",
            amount_cents: 25000,
            transaction_type: "income",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("transfer"),
            transaction_date: "2026-03-12",
            status: Some("confirmed"),
            notes: Some("Projeto de design"),
        },
        MockTransaction {
            description: "Farmacia - Remedios",
            amount_cents: 8900,
            transaction_type: "expense",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("cash"),
            transaction_date: "2026-03-17",
            status: Some("confirmed"),
            notes: Some("Drogaria Sao Paulo"),
        },
        MockTransaction {
            description: "Internet - Fatura",
            amount_cents: 12000,
            transaction_type: "expense",
            payer_id: 1,
            payee_id: None,
            payment_method: Some("debit"),
            transaction_date: "2026-03-08",
            status: Some("pending"),
            notes: Some("Vivo Fibra"),
        },
    ]
}

/// Mock member data for development
pub fn get_mock_members() -> Vec<MockMember> {
    vec![
        MockMember {
            name: "Miguel",
            email: Some("miguel@email.com"),
        },
        MockMember {
            name: "Ana",
            email: Some("ana@email.com"),
        },
    ]
}

/// Mock transaction structure
pub struct MockTransaction {
    pub description: &'static str,
    pub amount_cents: i64,
    pub transaction_type: &'static str,
    pub payer_id: i64,
    pub payee_id: Option<i64>,
    pub payment_method: Option<&'static str>,
    pub transaction_date: &'static str,
    pub status: Option<&'static str>,
    pub notes: Option<&'static str>,
}

/// Mock member structure
pub struct MockMember {
    pub name: &'static str,
    pub email: Option<&'static str>,
}
