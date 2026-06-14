import { useState, useEffect } from "react";
import { tours } from "./data/tourData";
import "./App.css";
import { jsPDF } from "jspdf";
import logo from "./assets/logo.png";
import autoTable from "jspdf-autotable";

export default function App() {

  const [cliente, setCliente] = useState("");
  const [pessoas, setPessoas] = useState(1);

  const [selecionados, setSelecionados] = useState([]);
  const [tabelaPrecos, setTabelaPrecos] = useState(tours);
  const [mostrarConfig, setMostrarConfig] = useState(false);

  

  function togglePasseio(tour) {

    const existe = selecionados.find(
      p => p.id === tour.id
    );

    if (existe) {
      setSelecionados(
        selecionados.filter(
          p => p.id !== tour.id
        )
      );
      return;
    }

    setSelecionados([
      ...selecionados,
      {
  ...tour,
  acrescimo: 0,
  desconto: 0,
  dataPasseio: "",
  horarioInicio: "",
  trajeto: "ida"
}
    ]);
  }


  function atualizar(id, campo, valor) {

  setSelecionados(prev =>
    prev.map(item =>
      item.id === id
        ? {
            ...item,
            [campo]:
              campo === "acrescimo" ||
              campo === "desconto"
                ? Number(valor)
                : valor
          }
        : item
    )
  );
}

function salvarPrecos() {

  localStorage.setItem(
    "precos",
    JSON.stringify(tabelaPrecos)
  );

  alert("Preços salvos!");

}

useEffect(() => {

  const precosSalvos =
    localStorage.getItem("precos");

  if (precosSalvos) {
    setTabelaPrecos(
      JSON.parse(precosSalvos)
    );
  }

}, []);

  const totalPasseios = selecionados.reduce(
  (acc, item) => {

    let valor =
      item.precoNet +
      item.acrescimo -
      item.desconto;

    if (
      item.categoria === "Transfer" &&
      item.trajeto === "idaVolta"
    ) {
      valor *= 2;
    }

    const subtotal =
      item.cobranca === "grupo"
        ? valor
        : valor * pessoas;

    return acc + subtotal;

  },
  0
);

const total = totalPasseios;

 const lucro = selecionados.reduce(
  (acc, item) => {

    const margem =
      item.acrescimo -
      item.desconto;

    if (item.cobranca === "grupo") {
      return acc + margem;
    }

    return acc + margem * pessoas;

  },
  0
);

function gerarPDF() {

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const img = new Image();

  img.src = logo;

  img.onload = () => {

    doc.addImage(
      img,
      "PNG",
      15,
      10,
      30,
      30
    );

    doc.setFontSize(18);

    doc.text(
      "DELTA E DUNA EXPEDIÇÕES",
      55,
      20
    );

    doc.setFontSize(11);

    doc.text(
      `Passageiro: ${cliente}`,
      15,
      50
    );

    doc.text(
      `Quantidade de pessoas: ${pessoas}`,
      15,
      58
    );

    doc.text(
      `Data de emissão: ${new Date().toLocaleDateString()}`,
      15,
      66
    );

    autoTable(doc, {

      startY: 80,

     head: [[
  "Passeio",
  "Data",
  "Horário",
  "Trajeto",
  "Tipo",
  "Valor"
]],

      body: selecionados.map(item => {

        const valor =
          item.precoNet +
          item.acrescimo -
          item.desconto;

        const subtotal =
          item.cobranca === "grupo"
            ? valor
            : valor * pessoas;

     return [

  item.nome,

  item.dataPasseio || "-",

  item.horarioInicio || "-",

  item.categoria === "Transfer"
    ? (
        item.trajeto === "idaVolta"
          ? "Ida e Volta"
          : item.trajeto === "volta"
            ? "Volta"
            : "Ida"
      )
    : "-",

  item.tipo === "privativo"
    ? "Privativo"
    : "Coletivo",

  `R$ ${subtotal.toFixed(2)}`

];

      })

    });

    const finalY =
      doc.lastAutoTable.finalY;

    doc.setFontSize(16);

    doc.text(
      `TOTAL: R$ ${total.toFixed(2)}`,
      15,
      finalY + 15
    );

    doc.save(
      `orcamento-${cliente || "cliente"}.pdf`
    );

  };

}



 return (
  <div className="container">

    <div className="cabecalho">

  <img 
  src={logo}
  alt="Delta Dunas"
  className="logo-titulo"
  />

  
  <p>
    Sistema de Orçamentos
  </p>

</div>
    <button
  onClick={() =>
    setMostrarConfig(!mostrarConfig)
  }
>
  ⚙️ Configurações
</button>

{mostrarConfig && (

  <div className="resumo">

    <h2>Configuração de Preços</h2>

    {tabelaPrecos.map(item => (

      <div
        key={item.id}
        style={{
          marginBottom: "10px"
        }}
      >

        <label>
          {item.nome}
        </label>

        <input
          type="number"
          value={item.precoNet}
          onChange={(e) =>
            atualizarPreco(
              item.id,
              e.target.value
            )
          }
        />

      </div>

    ))}

    <button
      onClick={salvarPrecos}
    >
      Salvar Preços
    </button>

  </div>

)}

    <div className="card">

      <input
        placeholder="Nome do cliente"
        value={cliente}
        onChange={e =>
          setCliente(e.target.value)
        }
      />

      <input
        type="number"
        min="1"
        value={pessoas}
        onChange={e =>
          setPessoas(Number(e.target.value))
        }
      />

    </div>

    

    <h2>Passeios Santo Amaro</h2>

{tabelaPrecos
  .filter(t => t.categoria === "Santo Amaro")
  .map(tour => {

    const ativo =
      selecionados.find(
        p => p.id === tour.id
      );

    return (

      <div
        key={tour.id}
        className="tour"
      >

        <label>{ativo && (

  <div className="ajustes">

    <input
      type="number"
      placeholder="Acréscimo"
      onChange={e =>
        atualizar(
          tour.id,
          "acrescimo",
          e.target.value
        )
      }
    />

    <input
      type="number"
      placeholder="Desconto"
      onChange={e =>
        atualizar(
          tour.id,
          "desconto",
          e.target.value
        )
      }
    />

    


    <input
  type="date"
  value={ativo?.dataPasseio || ""}
  onChange={(e) =>
    atualizar(
      tour.id,
      "dataPasseio",
      e.target.value
    )
  }
/>

<input
  type="time"
  value={ativo?.horarioInicio || ""}
  onChange={(e) =>
    atualizar(
      tour.id,
      "horarioInicio",
      e.target.value
    )
  }
/>

  </div>

)}

          <input
            type="checkbox"
            checked={!!ativo}
            onChange={() =>
              togglePasseio(tour)
            }
          />

         <strong>
  {tour.nome}
</strong>

<br />

<small>
  🕒 {tour.horario}
</small>

<br />

<small>
  {tour.tipo === "privativo"
    ? "🚙 Privativo"
    : "👥 Coletivo"}
</small>

<br />

<strong>
  R$ {tour.precoNet}
</strong>
        </label>

      </div>

    );

})}

<h2>Passeios Barreirinhas</h2>

{tabelaPrecos
  .filter(t => t.categoria === "Barreirinhas")
  .map(tour => {

    const ativo =
      selecionados.find(
        p => p.id === tour.id
      );

    return (

      <div
        key={tour.id}
        className="tour"
      >

        <label> {ativo && (

  <div className="ajustes">

    <input
      type="number"
      placeholder="Acréscimo"
      onChange={e =>
        atualizar(
          tour.id,
          "acrescimo",
          e.target.value
        )
      }
    />

    <input
      type="number"
      placeholder="Desconto"
      onChange={e =>
        atualizar(
          tour.id,
          "desconto",
          e.target.value
        )
      }
    />

    <input
  type="date"
  value={ativo?.dataPasseio || ""}
  onChange={(e) =>
    atualizar(
      tour.id,
      "dataPasseio",
      e.target.value
    )
  }
/>

<input
  type="time"
  value={ativo?.horarioInicio || ""}
  onChange={(e) =>
    atualizar(
      tour.id,
      "horarioInicio",
      e.target.value
    )
  }
/>

  </div>

)}

          <input
            type="checkbox"
            checked={!!ativo}
            onChange={() =>
              togglePasseio(tour)
            }
          />

          <strong>
  {tour.nome}
</strong>

<br />

<small>
  🕒 {tour.horario}
</small>

<br />

<small>
  {tour.tipo === "privativo"
    ? "🚙 Privativo"
    : "👥 Coletivo"}
</small>

<br />

<strong>
  R$ {tour.precoNet}
</strong>

        </label>

      </div>

    );

})}
    <h2>Transfers</h2>

{tabelaPrecos
  .filter(t => t.categoria === "Transfer")
  .map(tour => {
npm 
    const ativo =
      selecionados.find(
        p => p.id === tour.id
      );

    return (

      <div
        key={tour.id}
        className="tour"
      >

        <label>

          <input
            type="checkbox"
            checked={!!ativo}
            onChange={() =>
              togglePasseio(tour)
            }
          />

          <strong>
            {tour.nome}
          </strong>

          <br />

          <small>
            {tour.tipo === "privativo"
              ? "🚙 Privativo"
              : "👥 Coletivo"}
          </small>

          <br />

          <strong>
            R$ {tour.precoNet}
          </strong>

        </label>

        {ativo && (

          <div className="ajustes">

            <input
              type="number"
              placeholder="Acréscimo"
              onChange={e =>
                atualizar(
                  tour.id,
                  "acrescimo",
                  e.target.value
                )
              }
            />

            <input
              type="number"
              placeholder="Desconto"
              onChange={e =>
                atualizar(
                  tour.id,
                  "desconto",
                  e.target.value
                )
              }
            />

            <select
  value={ativo.trajeto}
  onChange={(e) =>
    atualizar(
      tour.id,
      "trajeto",
      e.target.value
    )
  }
>
  <option value="ida">
    Ida
  </option>

  <option value="volta">
    Volta
  </option>

  <option value="idaVolta">
    Ida e Volta
  </option>
</select>

            <input
  type="date"
  value={ativo?.dataPasseio || ""}
  onChange={(e) =>
    atualizar(
      tour.id,
      "dataPasseio",
      e.target.value
    )
  }
/>

<input
  type="time"
  value={ativo?.horarioInicio || ""}
  onChange={(e) =>
    atualizar(
      tour.id,
      "horarioInicio",
      e.target.value
    )
  }
/>

          </div>

        )}

      </div>

    );

})}

      <div className="resumo">

  <h2>Resumo</h2>

  <p>
    Cliente: {cliente}
  </p>

  <p>
    Pessoas: {pessoas}
  </p>

  <h3>
    Lucro: R$ {lucro.toFixed(2)}
  </h3>

  <h3>Passeios Selecionados</h3>

  {selecionados.map((item) => {

    const valor =
      item.precoNet +
      item.acrescimo -
      item.desconto;

    const subtotal =
      item.cobranca === "grupo"
        ? valor
        : valor * pessoas;

    return (

      <div key={item.id}>

        <strong>
  {item.nome}
</strong>

{item.categoria === "Transfer" && (
  <>
    {" "}
    (
    {item.trajeto === "idaVolta"
      ? "Ida e Volta"
      : item.trajeto === "volta"
        ? "Volta"
        : "Ida"}
    )
  </>
)}

        {" - R$ "}
        {subtotal.toFixed(2)}

      </div>

    );

  })}

  <h1>
    Total: R$ {total.toFixed(2)}
  </h1>

  <button
    onClick={() => {

      let texto =
        `ORÇAMENTO\n\n`;

      texto +=
        `Cliente: ${cliente}\n`;

      texto +=
        `Pessoas: ${pessoas}\n\n`;

    selecionados.forEach(item => {

  const valor =
    item.precoNet +
    item.acrescimo -
    item.desconto;

  const subtotal =
    item.cobranca === "grupo"
      ? valor
      : valor * pessoas;

  texto +=
    `${item.nome} - R$ ${subtotal.toFixed(2)}\n`;

});


texto +=
  `\nTOTAL: R$ ${total.toFixed(2)}`;

     window.open(
  `https://wa.me/5598970047815?text=${encodeURIComponent(texto)}`,
  "_blank"
);

    }}
  >
    Enviar WhatsApp
  </button>

  <button onClick={gerarPDF}>
  📄 Gerar PDF
</button>

  <button
  onClick={() => {

    let texto =
      `ORÇAMENTO\n\n`;

    texto +=
      `Cliente: ${cliente}\n`;

    texto +=
      `Pessoas: ${pessoas}\n\n`;

    selecionados.forEach(item => {

      const valor =
        item.precoNet +
        item.acrescimo -
        item.desconto;

      const subtotal =
        item.cobranca === "grupo"
          ? valor
          : valor * pessoas;

      texto +=
        `${item.nome} - R$ ${subtotal.toFixed(2)}\n`;

    });

   

    texto +=
      `\nTOTAL: R$ ${total.toFixed(2)}`;

    navigator.clipboard.writeText(texto);

    alert("Orçamento copiado!");
  }}
>
  📋 Copiar Orçamento
</button>

</div>

    </div>
  );
  
}
