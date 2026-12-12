import io

try:
    import pandas as pd  # type: ignore[reportMissingModuleSource]
except ImportError as exc:
    raise ImportError(
        "Donations exports require pandas. Install it in the active Python "
        "environment with `python -m pip install pandas`."
    ) from exc
from django.http import HttpResponse

XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def _safe_cell(value):
    """
    Spreadsheet apps treat cells starting with = + - @ as formulas. Donor
    messages are user-typed, so a message like =HYPERLINK(...) could run
    when a charity opens the export. Prefixing an apostrophe-style quote
    makes it plain text.
    """
    if isinstance(value, str) and value[:1] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + value
    return value


def dataframe_response(df, filename_base, file_type="csv"):
    """Turn a DataFrame into a CSV or XLSX download response."""
    # Sanitise every non-numeric column. (Don't test for dtype == object:
    # pandas 3 stores text as a dedicated string dtype, which that would miss.)
    df = df.apply(lambda col: col if pd.api.types.is_numeric_dtype(col) else col.map(_safe_cell))

    if file_type == "xlsx":
        buffer = io.BytesIO()
        df.to_excel(buffer, index=False, sheet_name="Donations", engine="openpyxl")
        response = HttpResponse(buffer.getvalue(), content_type=XLSX_TYPE)
        response["Content-Disposition"] = f'attachment; filename="{filename_base}.xlsx"'
        return response

    response = HttpResponse(df.to_csv(index=False), content_type="text/csv")
    response["Content-Disposition"] = f'attachment; filename="{filename_base}.csv"'
    return response